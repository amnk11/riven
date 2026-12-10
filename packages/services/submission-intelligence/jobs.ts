import { db, sql } from "@repo/database";
import intelligence from "./index";

export type SubmissionJobKind = "batch" | "digest";
type Job = { id: string; form_id: string; user_id: string; kind: SubmissionJobKind;
  requested_at: string; status: "pending" | "running" | "complete" | "failed"; analyzed: number; claim: string };

export async function enqueueSubmissionJob(formId: string, userId: string, kind: SubmissionJobKind) {
  const result = await db.execute<{id:string}>(sql`
    insert into submission_ai_jobs(form_id,user_id,kind)
    select id,created_by,${kind} from forms where id = ${formId} and created_by = ${userId}
    on conflict(form_id,kind) where status in ('pending','running')
    do update set kind = excluded.kind returning id
  `);
  if (!result.rows[0]) throw new Error("Form unavailable");
  return { jobId: result.rows[0].id };
}

export async function getSubmissionJob(formId: string, userId: string, kind: SubmissionJobKind) {
  const result = await db.execute<Pick<Job,"id"|"status"|"analyzed">>(sql`
    select j.id,j.status,j.analyzed from submission_ai_jobs j join forms f on f.id=j.form_id
    where j.form_id=${formId} and j.user_id=${userId} and f.created_by=${userId} and j.kind=${kind}
    order by j.requested_at desc,j.id desc limit 1
  `);
  return result.rows[0] ?? null;
}

export async function processSubmissionJob() {
  const job = await db.transaction(async tx => {
    // Serialize the brief claim transaction across replicas. Provider calls run outside it.
    await tx.execute(sql`select pg_advisory_xact_lock(hashtext('riven:submission-ai-claim'))`);
    const result = await tx.execute<Job>(sql`
      update submission_ai_jobs set status='running', claim=gen_random_uuid(), locked_until=now()+interval '10 minutes'
      where id = (
        select candidate.id from submission_ai_jobs candidate
        where candidate.available_at <= now() and
          (candidate.status='pending' or (candidate.status='running' and candidate.locked_until < now()))
          and not exists (
            select 1 from submission_ai_jobs active where active.form_id=candidate.form_id
            and active.status='running' and active.locked_until >= now()
          )
        order by candidate.available_at,candidate.requested_at limit 1 for update skip locked
      ) returning *
    `);
    return result.rows[0];
  });
  if (!job) return false;
  const scope = {formId:job.form_id,userId:job.user_id};
  try {
    const result = await intelligence.batchAnalyze({...scope,through:new Date(job.requested_at)});
    if (!result.analyzed && job.kind === "digest") await intelligence.generateFormDigest(scope);
    await db.execute(sql`
      update submission_ai_jobs set status=${result.analyzed ? "pending" : "complete"},
      analyzed=analyzed+${result.analyzed}, available_at=now(), locked_until=null, claim=null, failures=0
      where id=${job.id} and claim=${job.claim}
    `);
  } catch {
    await db.execute(sql`
      update submission_ai_jobs set status=case when failures>=2 then 'failed' else 'pending' end,
      failures=failures+1, available_at=now()+interval '1 minute' * power(2,failures),
      locked_until=null, claim=null where id=${job.id} and claim=${job.claim}
    `);
  }
  return true;
}
