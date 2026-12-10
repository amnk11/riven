import { expect, it } from "vitest";
import { randomUUID } from "node:crypto";
import { db, sql } from "@repo/database";
import { user } from "@repo/database/schema";
import Forms from "../form";
import { enqueueSubmissionJob, getSubmissionJob, processSubmissionJob } from "../submission-intelligence/jobs";

it("deduplicates owner requests, denies another tenant and reclaims an expired job", async () => {
  const url = new URL(process.env.DATABASE_URL ?? "");
  if (url.pathname !== "/riven_ci" || !["localhost","127.0.0.1"].includes(url.hostname))
    throw new Error("Expected an isolated local riven_ci database");
  const owner = randomUUID();
  const other = randomUUID();
  await db.insert(user).values([owner,other].map(id => ({id,name:"AI jobs QA",email:id+"@example.invalid"})));
  const form = await new Forms().createForm({title:"AI jobs QA",createdBy:owner});
  const [first,duplicate] = await Promise.all([
    enqueueSubmissionJob(form.id,owner,"batch"), enqueueSubmissionJob(form.id,owner,"batch"),
  ]);
  expect(first.jobId).toBe(duplicate.jobId);
  await expect(enqueueSubmissionJob(form.id,other,"batch")).rejects.toThrow("Form unavailable");
  expect(await getSubmissionJob(form.id,other,"batch")).toBeNull();
  await db.execute(sql`update submission_ai_jobs set status='running',locked_until=now()-interval '1 minute',available_at='2000-01-01'
    where id=${first.jobId}`);
  expect(await processSubmissionJob()).toBe(true);
  expect(await getSubmissionJob(form.id,owner,"batch")).toMatchObject({status:"complete",analyzed:0});
});
