import { beforeAll, describe, expect, it, vi } from "vitest";
import { randomUUID } from "node:crypto";
import { db, eq, pool, sql } from "@repo/database";
import { user, formsTable, formSubmissionInsightsTable, formFieldTable, integrationDeliveriesTable, formIntegrationsTable } from "@repo/database/schema";
import Submissions from "../form-submission";
import Forms from "../form";
import Fields from "../form-field";
import { SubmissionIntelligenceService } from "../submission-intelligence";
import { aiService } from "@repo/ai";
import { AIUsageService } from "../ai-usage";

const service = new Submissions();
const intelligence = new SubmissionIntelligenceService();
const owner = randomUUID(), other = randomUUID();
let formId: string, fieldId: string, submissionId: string;
beforeAll(async () => {
  const url = new URL(process.env.DATABASE_URL ?? "");
  if (url.pathname !== "/riven_ci" || !["localhost","127.0.0.1"].includes(url.hostname))
    throw new Error("Release integration tests require a disposable local riven_ci database");
  await db.insert(user).values([owner,other].map(id => ({id,name:"QA",email:id+"@example.invalid"})));
  const form = await new Forms().createForm({title:"QA",createdBy:owner,initialFields:[{label:"Contact",type:"EMAIL",isRequired:true}]});
  formId = form.id;
  const [field] = await db.select().from(formFieldTable).where(eq(formFieldTable.formId,formId));
  fieldId = field!.id;
});
describe.sequential("release workflows", () => {
  it("keeps unpublished forms private and permits the creator's preview", async () => {
    const forms = new Forms();
    expect(await forms.getPublicFormById({formId})).toBeNull();
    expect(await forms.getOwnerFormById({formId,userId:other})).toBeNull();
    expect((await forms.getOwnerFormById({formId,userId:owner}))?.id).toBe(formId);
    await forms.togglePublishForm({formId,userId:owner,isPublished:true});
  });
  it("accepts an empty response when all questions are optional", async () => {
    const forms = new Forms();
    const form = await forms.createForm({
      title: "Optional question", createdBy: owner,
      initialFields: [{ label: "Comment", type: "SHORT_TEXT" }],
    });
    await forms.togglePublishForm({ formId: form.id, userId: owner, isPublished: true });
    const result = await service.submitForm({formId: form.id, values: []});
    const saved = await service.getSubmissionById({submissionId: result.id, userId: owner});
    expect(saved?.values).toEqual([]);
  });
  it("enforces conditional fields without requiring hidden answers", async () => {
    const forms = new Forms();
    const form = await forms.createForm({
      title: "Conditional QA", createdBy: owner, initialFields: [
        {label:"Contact needed",type:"YES_NO",isRequired:true},
        {label:"Contact email",type:"EMAIL",isRequired:true,visibilityRules:[{sourceFieldKey:"Contact needed",operator:"EQUALS",value:"Yes"}]},
      ],
    });
    await forms.togglePublishForm({formId:form.id,userId:owner,isPublished:true});
    const schema = await forms.getPublicFormById({formId:form.id});
    const [gate, contact] = schema!.fields;
    await expect(service.submitForm({formId:form.id,values:[{formFieldId:gate!.id,value:"No"}]})).resolves.toHaveProperty("id");
    await expect(service.submitForm({formId:form.id,values:[{formFieldId:gate!.id,value:"Yes"}]})).rejects.toThrow("Answer required");
    await expect(service.submitForm({formId:form.id,values:[
      {formFieldId:gate!.id,value:"No"}, {formFieldId:contact!.id,value:"qa@example.invalid"},
    ]})).rejects.toThrow("Answer to unavailable question");
  });
  it("serializes field creation and reordering under the same form lock", async () => {
    const isolated = await new Forms().createForm({
      title: "Concurrent ordering", createdBy: owner,
      initialFields: [{label:"A",type:"SHORT_TEXT"},{label:"B",type:"SHORT_TEXT"}],
    });
    const service = new Fields();
    const original = await service.getFields({formId:isolated.id,userId:owner});
    const [first, second] = original;
    await Promise.all([
      service.createField({formId:isolated.id,userId:owner,label:"C".repeat(100),type:"SHORT_TEXT",isRequired:false}),
      service.createField({formId:isolated.id,userId:owner,label:"D",type:"SHORT_TEXT",isRequired:false}),
      service.reorderFields({formId:isolated.id,userId:owner,fieldId:second!.id,newIndex:first!.index}),
    ]);
    const ordered = await service.getFields({formId:isolated.id,userId:owner});
    expect(ordered).toHaveLength(4);
    expect(new Set(ordered.map(field=>field.index)).size).toBe(4);
    expect(ordered.findIndex(field=>field.id===second!.id)).toBeLessThan(ordered.findIndex(field=>field.id===first!.id));
  });
  it("scopes account submission pagination to the selected owned form", async () => {
    const forms = new Forms();
    const form = await forms.createForm({title:"Scoped export",createdBy:owner});
    await forms.togglePublishForm({formId:form.id,userId:owner,isPublished:true});
    const saved = await service.submitForm({formId:form.id,values:[]});
    const owned = await service.getAllUserSubmissions(owner,undefined,form.id);
    expect(owned.submissions.map(row=>row.id)).toEqual([saved.id]);
    const foreign = await service.getAllUserSubmissions(other,undefined,form.id);
    expect(foreign.submissions).toEqual([]);
  });
  it("admits only one concurrent single-submission analysis to the provider", async () => {
    const forms = new Forms();
    const form = await forms.createForm({title:"AI lease",createdBy:owner});
    await forms.togglePublishForm({formId:form.id,userId:owner,isPublished:true});
    const response = await service.submitForm({formId:form.id,values:[]});
    let enter!: () => void;
    let finish!: () => void;
    const started = new Promise<void>(resolve => { enter = resolve; });
    const release = new Promise<void>(resolve => { finish = resolve; });
    const provider = vi.spyOn(aiService,"analyzeSubmissions").mockImplementation(async () => {
      enter();
      await release;
      throw new Error("Synthetic provider failure");
    });
    try {
      const first = intelligence.analyzeSubmission({submissionId:response.id,userId:owner});
      const settled = expect(first).rejects.toThrow("Synthetic provider failure");
      await started;
      await expect(intelligence.analyzeSubmission({submissionId:response.id,userId:owner})).rejects.toThrow("already running");
      finish();
      await settled;
      expect(provider).toHaveBeenCalledTimes(1);
    } finally {
      finish();
      provider.mockRestore();
    }
  });
  it("enforces the conversational route and does not require a skipped field", async () => {
    const form = await new Forms().createForm({title:"Conversation QA",createdBy:owner,presentationMode:"conversational",
      initialFields:[{label:"Skip?",type:"YES_NO"},{label:"Reason",type:"SHORT_TEXT",isRequired:true},{label:"End",type:"SHORT_TEXT"}]});
    const [gate,skipped,end] = (await new Forms().getOwnerFormById({formId:form.id,userId:owner}))!.fields;
    await db.update(formFieldTable).set({logicRules:[{condition:"equals",value:"Yes",targetFieldId:end!.id}]}).where(eq(formFieldTable.id,gate!.id));
    await new Forms().togglePublishForm({formId:form.id,userId:owner,isPublished:true});
    const answer = {formFieldId:gate!.id,value:"Yes"};
    await expect(service.submitForm({formId:form.id,values:[answer]})).resolves.toHaveProperty("id");
    await expect(service.submitForm({formId:form.id,values:[answer,{formFieldId:skipped!.id,value:"Unexpected"}]})).rejects.toThrow("Answer to unavailable question");
    await expect(service.submitForm({formId:form.id,values:[{...answer,value:"No"}]})).rejects.toThrow("Answer required");
  });
  it("excludes legacy password answers from every submission read model", async () => {
    const forms = new Forms();
    const form = await forms.createForm({title:"Legacy password",createdBy:owner,initialFields:[{label:"Old password",type:"PASSWORD"}]});
    const [field] = (await forms.getOwnerFormById({formId:form.id,userId:owner}))!.fields;
    const inserted = await db.execute<{id:string}>(sql`
      insert into form_submissions(form_id,values)
      values (${form.id},${JSON.stringify([{formFieldId:field!.id,value:"synthetic-secret"}])}::json) returning id
    `);
    const id = inserted.rows[0]!.id;
    expect((await service.getSubmissionById({submissionId:id,userId:owner}))?.values).toEqual([]);
    expect((await service.getFormSubmissions({formId:form.id,userId:owner,limit:50})).submissions[0]?.values).toEqual([]);
    const account = await service.getAllUserSubmissions(owner);
    expect(account.submissions.find(row=>row.id===id)?.values).toEqual([]);
  });
  it("validates schema and atomically deduplicates submissions with integration intents", async () => {
    await expect(service.submitForm({formId,values:[]})).rejects.toThrow("Answer required");
    await expect(service.submitForm({formId,values:[{formFieldId:fieldId,value:"bad"}]})).rejects.toThrow("Invalid answer");
    await db.insert(formIntegrationsTable).values({formId,provider:"google_sheets",isActive:true,config:{}});
    const input={formId,attemptId:randomUUID(),values:[{formFieldId:fieldId,value:"qa@example.invalid"}]};
    const [a,b]=await Promise.all([service.submitForm(input),service.submitForm(input)]);
    expect(a.id).toBe(b.id);
    submissionId=a.id;
    expect(await db.select().from(integrationDeliveriesTable).where(eq(integrationDeliveriesTable.formSubmissionId,a.id))).toHaveLength(1);
  });
  it("checks ownership on cache misses and cache hits", async () => {
    await expect(intelligence.analyzeSubmission({submissionId,userId:other})).rejects.toThrow("access denied");
    await db.insert(formSubmissionInsightsTable).values({formId,submissionId,sentiment:"neutral",summary:"QA",isSpam:false});
    await expect(intelligence.analyzeSubmission({submissionId,userId:other})).rejects.toThrow("access denied");
    expect((await intelligence.analyzeSubmission({submissionId,userId:owner})).cached).toBe(true);
  });
  it("rejects foreign attachment claims and deletion by another account", async () => {
    await expect(service.deleteSubmission({submissionId,userId:other})).rejects.toThrow("access denied");
    const [field]=await db.insert(formFieldTable).values({formId,type:"FILE_UPLOAD",label:"Upload",labelKey:"upload",index:"2"}).returning();
    const values=[{formFieldId:fieldId,value:"qa@example.invalid"},{formFieldId:field!.id,value:JSON.stringify({fileId:randomUUID()})}];
    await expect(service.submitForm({formId,values})).rejects.toThrow("Invalid attachment");
    expect((await service.getSubmissionById({submissionId,userId:owner}))?.id).toBe(submissionId);
  });
  it("restores historical IDs and metadata on undo",async ()=>{
    const usage=new AIUsageService();
    await usage.applyFormDiff({formId,userId:owner,diff:{titleUpdate:"Edited"}});
    await usage.restoreLastSnapshot({formId,userId:owner});
    expect((await new Forms().getOwnerFormById({formId,userId:owner}))?.title).toBe("QA");
    expect((await service.getSubmissionById({submissionId,userId:owner}))?.values[0]?.label).toBe("Contact");
  });
  it("enforces the final quota slot under concurrent requests",async ()=>{
    const usage=new AIUsageService();
    const quota=await usage.checkQuota({userId:owner,actionType:"GENERATE_FORM"});
    await usage.reserve(owner,"GENERATE_FORM",quota.remaining-1);
    const outcomes=await Promise.allSettled([usage.reserve(owner,"GENERATE_FORM"),usage.reserve(owner,"GENERATE_FORM")]);
    expect(outcomes.filter(o=>o.status==="fulfilled")).toHaveLength(1);
  });
  it("reads every submission once across equal-timestamp cursor boundaries",async ()=>{
    await db.execute(sql`insert into form_submissions(form_id,values,created_at)
      select ${formId}::uuid,'[]'::json,'2020-01-01'::timestamp from generate_series(1,63)`);
    const first=await service.getFormSubmissions({formId,userId:owner,limit:50});
    const next=await service.getFormSubmissions({formId,userId:owner,limit:50,cursor:first.nextCursor!});
    expect(new Set([...first.submissions,...next.submissions].map(r=>r.id)).size).toBe(64);
    expect(next.nextCursor).toBeNull();
  });
});
