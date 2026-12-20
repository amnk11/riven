import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { randomUUID } from "node:crypto";
import type { AddressInfo } from "node:net";
import { db, eq, sql } from "@repo/database";
import { user, formFieldTable, formIntegrationsTable, integrationConnectionsTable, integrationDeliveriesTable } from "@repo/database/schema";
import Forms from "../form";
import { AIUsageService } from "../ai-usage";
import Submissions from "../form-submission";
import { deliveryWorkerHandler } from "../integrations/engine";
import { cleanExpiredUploads } from "../integrations/pgboss";
import { persistSheetsRefresh } from "../integrations/sheets-credentials";
import { decryptCredentials, encryptCredentials } from "../integrations/crypto";
import { emailService } from "@repo/email";

const forms = new Forms();
const submissions = new Submissions();
const owner = randomUUID();
const localFetch = globalThis.fetch;

beforeAll(async () => {
  const url = new URL(process.env.DATABASE_URL ?? "");
  if (url.pathname !== "/riven_ci" || !["localhost", "127.0.0.1"].includes(url.hostname))
    throw new Error("Provider simulations require the disposable local riven_ci database");
  await db.insert(user).values({ id: owner, name: "Provider QA", email: owner + "@example.invalid" });
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

describe("isolated provider contracts", () => {
  it("uploads anonymously, claims checked metadata and cleans up through the worker", async () => {
    vi.stubEnv("IMAGEKIT_PRIVATE_KEY", "qa-only");
    vi.stubEnv("IMAGEKIT_URL_ENDPOINT", "https://ik.imagekit.io/qa");
    const { createUploadTestServer } = await import("../../../apps/api/qa/upload-server");
    const form = await forms.createForm({
      title: "Upload QA", createdBy: owner,
      initialFields: [{ label: "Document", type: "FILE_UPLOAD", options: ['{"allowedTypes":"pdf_only"}'] }],
    });
    const [field] = await db.select().from(formFieldTable).where(eq(formFieldTable.formId, form.id));
    expect(field).toBeDefined();
    const server = createUploadTestServer();
    await new Promise<void>(resolve => server.once("listening", resolve));
    const url = "http://127.0.0.1:" + (server.address() as AddressInfo).port + "/uploads";
    let invalidProviderUrl = false;
    const remote = vi.fn(async (input: string, init?: RequestInit) => {
      if (input === "https://upload.imagekit.io/api/v1/files/upload") {
        expect(init?.body).toBeInstanceOf(FormData);
        return Response.json({ fileId: invalidProviderUrl ? "qa_rejected" : "qa_remote", url: invalidProviderUrl ? "https://example.invalid/sample.pdf" : "https://ik.imagekit.io/qa/sample.pdf", name: "sample.pdf", size: 10 });
      }
      if (["https://api.imagekit.io/v1/files/qa_remote","https://api.imagekit.io/v1/files/qa_rejected"].includes(input) && init?.method === "DELETE") return new Response(null, { status: 204 });
      throw new Error("Unexpected external request");
    });
    vi.stubGlobal("fetch", remote);
    try {
      const intentUrl = url + "/intent/" + field!.id;
      expect((await localFetch(intentUrl, {method:"POST"})).status).toBe(429);
      await forms.togglePublishForm({formId:form.id,userId:owner,isPublished:true});
      const intent = await localFetch(intentUrl, {method:"POST"});
      expect(intent.status).toBe(200);
      const { id } = await intent.json();
      const upload = () => localFetch(url + "/" + id + "?ext=pdf", {method:"POST",headers:{"content-type":"application/pdf"},body:"%PDF-1.7\n"});
      expect((await upload()).status).toBe(200);
      expect((await upload()).status).toBe(403);
      const response = await submissions.submitForm({formId:form.id,values:[{
        formFieldId:field!.id,value:JSON.stringify({fileId:id,fileUrl:"https://example.invalid/untrusted"}),
      }]});
      const saved = await submissions.getSubmissionById({submissionId:response.id,userId:owner});
      expect(saved?.values[0]?.value).toContain("https://ik.imagekit.io/qa/sample.pdf");
      const ai = new AIUsageService();
      await ai.applyFormDiff({formId:form.id,userId:owner,diff:{titleUpdate:"Edited",removedFieldKeys:[field!.labelKey]}});
      const detached = await db.execute<{field_id: string | null}>(sql`select field_id from upload_intents where id=${id}`);
      expect(detached.rows[0]?.field_id).toBeNull();
      await ai.restoreLastSnapshot({formId:form.id,userId:owner});
      const link = await db.execute<{field_id:string}>(sql`select field_id from upload_intents where id=${id}`);
      expect(link.rows[0]?.field_id).toBe(field!.id);
      invalidProviderUrl = true;
      const rejected = await localFetch(intentUrl, {method:"POST"});
      const rejectedId = (await rejected.json()).id;
      const rejectedUpload = await localFetch(url + "/" + rejectedId + "?ext=pdf", {method:"POST",body:"%PDF-1.7\n"});
      expect(rejectedUpload.status).toBe(502);
      const rejectedMetadata = await db.execute<{metadata:unknown}>(sql`select metadata from upload_intents where id=${rejectedId}`);
      expect(rejectedMetadata.rows[0]?.metadata).toBeNull();
      await forms.deleteForm({formId:form.id,userId:owner});
      await cleanExpiredUploads();
      expect(remote).toHaveBeenCalledTimes(4);
      const remaining = await db.execute(sql`select id from upload_intents where id=${id}`);
      expect(remaining.rows).toHaveLength(0);
      const secondIntent = await localFetch(intentUrl, {method:"POST"});
      expect(secondIntent.status).toBe(429);
    } finally {
      await new Promise<void>((resolve,reject) => server.close(error => error ? reject(error) : resolve()));
    }
  });

  it("handles Resend acceptance, rejection and recovery email failure", async () => {
    const remote = vi.fn(async (_url: string, init?: RequestInit) => {
      expect(JSON.parse(String(init?.body)).to).toBe("recipient@example.invalid");
      return Response.json({id:"qa-mail"});
    });
    vi.stubGlobal("fetch", remote);
    const message = {email:"recipient@example.invalid",formTitle:"QA",submittedAt:new Date(),answersSummary:[]};
    await expect(emailService.notifyRespondent(message)).resolves.toBe(true);
    remote.mockImplementation(async () => Response.json({name:"validation_error", message:"synthetic rejection"}, {status:400}));
    await expect(emailService.notifyRespondent(message)).rejects.toThrow("Email provider rejected response copy");
    await expect(emailService.sendPasswordReset({email:message.email,resetLink:"https://example.invalid/reset"})).resolves.toBeUndefined();
    expect(remote).toHaveBeenCalledTimes(3);
  });

  it("allows only one refresh for a credential version and preserves the refresh token", async () => {
    const prior = {accessToken:"qa-old",refreshToken:"qa-retain",expiresAt:Date.now(),tokenType:"Bearer"};
    const [connection] = await db.insert(integrationConnectionsTable).values({
      userId:owner,provider:"google_sheets",encryptedCredentials:encryptCredentials(JSON.stringify(prior)),
    }).returning();
    const versions = await Promise.all(["qa-first","qa-second"].map(accessToken =>
      persistSheetsRefresh(connection!,prior,{accessToken,expiresAt:prior.expiresAt+3600000})));
    expect(versions.filter(Boolean)).toHaveLength(1);
    const latest = await db.query.integrationConnectionsTable.findFirst({where:eq(integrationConnectionsTable.id,connection!.id)});
    expect(latest?.version).toBe(connection!.version+1);
    const stored = JSON.parse(decryptCredentials(latest!.encryptedCredentials));
    expect(stored.refreshToken).toBe("qa-retain");
    expect(stored.accessToken).toBe(versions[0] ? "qa-first" : "qa-second");
    expect(await persistSheetsRefresh(connection!,prior,{accessToken:"qa-stale",expiresAt:prior.expiresAt})).toBe(false);
  });

  it("reconciles a Sheets write with a lost response and ignores completed jobs", async () => {
    const form = await forms.createForm({title:"Sheets QA",createdBy:owner});
    await forms.togglePublishForm({formId:form.id,userId:owner,isPublished:true});
    const encryptedCredentials = encryptCredentials(JSON.stringify({
      accessToken:"qa-token",refreshToken:"qa-refresh",expiresAt:Date.now()+3600000,
    }));
    const [connection] = await db.insert(integrationConnectionsTable)
      .values({userId:owner,provider:"google_sheets",encryptedCredentials}).returning();
    await db.insert(formIntegrationsTable).values({
      formId:form.id,provider:"google_sheets",isActive:true,connectionId:connection!.id,
      config:{version:1,spreadsheetId:"qa-sheet",sheetId:1,sheetName:"Responses",fieldMapping:[{formFieldId:randomUUID(),columnHeader:"Answer"}]},
    });
    const submission = await submissions.submitForm({formId:form.id,values:[]});
    const [delivery] = await db.select().from(integrationDeliveriesTable)
      .where(eq(integrationDeliveriesTable.formSubmissionId,submission.id));
    const id = delivery!.id;
    let sheetsHasRow = false;
    let appendCount = 0;
    let denied = false;
    vi.stubGlobal("fetch", vi.fn(async (input: string, init?: RequestInit) => {
      const url = new URL(input);
      expect(url.hostname).toBe("sheets.googleapis.com");
      if (denied) return Response.json({}, {status:401});
      if (init?.method === "POST") {
        appendCount++;
        sheetsHasRow = true;
        return Response.json({}, {status:503});
      }
      if (url.pathname.includes("/values/")) return Response.json({values:sheetsHasRow?[[submission.id]]:[]});
      return Response.json({sheets:[{properties:{sheetId:1,title:"Responses"}}]});
    }));
    const claimId = randomUUID();
    const claim = async (attemptCount: number) => db.update(integrationDeliveriesTable)
      .set({status:"PROCESSING",attemptCount,lockedBy:claimId}).where(eq(integrationDeliveriesTable.id,id));
    const read = async () => (await db.select().from(integrationDeliveriesTable).where(eq(integrationDeliveriesTable.id,id)))[0];
    await claim(1);
    await deliveryWorkerHandler(id,claimId);
    expect(await read()).toMatchObject({status:"PENDING",lastError:"RETRYABLE",nextAttemptAt:expect.any(Date)});
    await claim(2);
    await deliveryWorkerHandler(id,claimId);
    await deliveryWorkerHandler(id,claimId);
    expect(await read()).toMatchObject({status:"SUCCEEDED",lastError:null});
    expect(appendCount).toBe(1);

    await claim(3);
    const replacement = randomUUID();
    const providerFetch = globalThis.fetch;
    vi.stubGlobal("fetch", async (input: string, init?: RequestInit) => {
      await db.update(integrationDeliveriesTable).set({lockedBy:replacement}).where(eq(integrationDeliveriesTable.id,id));
      return providerFetch(input,init);
    });
    await deliveryWorkerHandler(id,claimId);
    expect(await read()).toMatchObject({status:"PROCESSING",lockedBy:replacement});
    vi.stubGlobal("fetch",providerFetch);

    denied = true;
    await claim(3);
    await deliveryWorkerHandler(id,claimId);
    expect(await read()).toMatchObject({status:"REAUTH_REQUIRED",nextAttemptAt:null});
    expect(appendCount).toBe(1);
  });
});
