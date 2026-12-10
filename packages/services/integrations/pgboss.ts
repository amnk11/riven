import { PgBoss } from "pg-boss";
import { db, sql } from "@repo/database";
import { env } from "@repo/database/env";
import { deliveryWorkerHandler } from "./engine";
import { processSubmissionJob } from "../submission-intelligence/jobs";
import { ImageKitStorage } from "../storage/imagekit";

export async function cleanExpiredUploads() {
  const expired = await db.execute<{id: string}>(sql`select id from upload_intents where
    (claimed and submission_id is null) or (not claimed and created_at < now() - interval '1 day')
    order by created_at limit 50`);
  const storage = new ImageKitStorage();
  for (const {id} of expired.rows) {
    await db.transaction(async tx => {
      const candidate = await tx.execute<{remote_id: string | null}>(sql`
        select remote_id from upload_intents where id = ${id} and (
          (claimed and submission_id is null) or (not claimed and created_at < now() - interval '1 day')
        ) for update skip locked
      `);
      const file = candidate.rows[0];
      if (file && (!file.remote_id || await storage.deleteFile(file.remote_id))) {
        await tx.execute(sql`delete from upload_intents where id = ${id}`);
      }
    });
  }
}

export async function startQueue() {
  const boss = new PgBoss({connectionString: env.DATABASE_URL, max: 3});
  boss.on("error", () => console.error("Delivery queue connection failed"));
  await boss.start();
  const queue = "riven-outbox";
  await boss.createQueue(queue, {policy:"singleton"});
  await boss.work(queue, async () => {
    await db.execute(sql`update integration_deliveries set status = case when attempt_count < 6 then 'PENDING'::integration_delivery_status else 'FAILED'::integration_delivery_status end,
      next_attempt_at = now(), locked_by = null, locked_at = null, last_error = '"Previous claim expired"'::jsonb
      where status='PROCESSING' and locked_at < now()-interval '10 minutes'`);
    for (let n=0; n<30; n++) {
      const result = await db.execute<{id:string;locked_by:string}>(sql`update integration_deliveries set status='PROCESSING',
        locked_at=now(),locked_by=gen_random_uuid()::text,attempt_count=attempt_count+1 where id=(
          select id from integration_deliveries where status='PENDING' and (next_attempt_at is null or next_attempt_at<=now())
          order by created_at for update skip locked limit 1) returning id,locked_by`);
      const row = result.rows[0];
      if (!row) break;
      try {
        await deliveryWorkerHandler(row.id,row.locked_by);
      } catch {
        console.error(JSON.stringify({event:"outbox.delivery_unconfirmed",deliveryId:row.id}));
      }
    }
    await cleanExpiredUploads();
    await db.execute(sql`delete from request_windows where expires_at < now()`);
    const backlog = await db.execute(sql`select status,count(*)::int as count,min(created_at) as oldest from integration_deliveries where status<>'SUCCEEDED' group by status`);
    console.info(JSON.stringify({event:"outbox.heartbeat",backlog:backlog.rows}));
  });
  await boss.schedule(queue,"* * * * *");
  await boss.send(queue);
  const aiQueue = "riven-submission-ai";
  await boss.createQueue(aiQueue, {policy:"singleton"});
  await boss.work(aiQueue, async () => { await processSubmissionJob(); });
  await boss.schedule(aiQueue,"* * * * *");
  await boss.send(aiQueue);
  return boss;
}
