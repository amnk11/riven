import { z } from "zod";
import { db, eq, and, desc, asc, inArray, sql } from '@repo/database'
import { formSubmissionTable } from '@repo/database/models/form-submission'
import { formsTable } from '@repo/database/models/form'
import { formFieldTable } from '@repo/database/models/form-field'
import { formSubmissionInsightsTable } from '@repo/database/models/submission-insights'
import { formIntegrationsTable, integrationDeliveriesTable } from '@repo/database/models/integrations'
import { emailService, formatAnswerValue } from '@repo/email'
import { logger } from '@repo/logger'
import {
    type SubmitFormInputType,
    submitFormInput,
    type GetFormSubmissionsInputType,
    getFormSubmissionsInput,
    type GetSubmissionByIdInputType,
    getSubmissionByIdInput,
} from './model'
import { validateAnswers } from './validate-answers'

class FormSubmissionService {

    public async submitForm(payload: SubmitFormInputType) {
        const { formId, values: answers, sendCopyEmail, attemptId } = await submitFormInput.parseAsync(payload)

        const { submissionId, values, title, duplicate } = await db.transaction(async (tx) => {
            const [form] = await tx.select().from(formsTable).where(and(eq(formsTable.id,formId),eq(formsTable.isPublished,true))).for("share");
            if (!form) throw new Error("Form unavailable");
            if (attemptId) {
                await tx.execute(sql`select pg_advisory_xact_lock(hashtext(${formId + attemptId}))`);
                const [existing] = await tx.select({id:formSubmissionTable.id}).from(formSubmissionTable)
                  .where(and(eq(formSubmissionTable.formId,formId),eq(formSubmissionTable.attemptId,attemptId)));
                if (existing) return {submissionId:existing.id,values:[],title:form.title,duplicate:true};
            }
            const fields = await tx.select().from(formFieldTable).where(eq(formFieldTable.formId,formId)).orderBy(asc(formFieldTable.index));
            const values = validateAnswers(fields, answers, form.presentationMode === "conversational");
            const uploads: string[] = [];
            for (const answer of values) {
              if (fields.find(f => f.id === answer.formFieldId)?.type !== "FILE_UPLOAD") continue;
              const raw = JSON.parse(answer.value);
              const field = fields.find(item => item.id === answer.formFieldId);
              const setting = field?.options?.find(option => option.startsWith("{"));
              const { maxFiles } = z.object({maxFiles:z.coerce.number().int().min(1).max(20).default(1)})
                .parse(setting ? JSON.parse(setting) : {});
              const files = z.array(z.object({fileId:z.uuid()})).min(1).max(maxFiles).parse(Array.isArray(raw) ? raw : [raw]);
              const verified = [];
              for (const file of files) {
                const result = await tx.execute<{id:string;metadata:unknown}>(sql`select id,metadata from upload_intents
                  where id=${file.fileId} and field_id=${answer.formFieldId} and form_id=${formId}
                  and not claimed and metadata is not null and created_at>now()-interval '1 day' for update`);
                const item = result.rows[0];
                if (!item || uploads.includes(item.id)) throw new Error("Invalid attachment");
                uploads.push(item.id);
                verified.push(item.metadata);
              }
              answer.value = JSON.stringify(Array.isArray(raw) ? verified : verified[0]);
            }
            const result = await tx
                .insert(formSubmissionTable)
                .values({ formId, values, attemptId })
                .returning({ id: formSubmissionTable.id })

            if (!result || result.length === 0 || !result[0]?.id)
                throw new Error('Something went wrong while saving your submission')

            const subId = result[0].id

            // Create durable delivery intents for all active integrations on this form
            const activeIntegrations = await tx
                .select({ id: formIntegrationsTable.id })
                .from(formIntegrationsTable)
                .where(
                    and(
                        eq(formIntegrationsTable.formId, formId),
                        eq(formIntegrationsTable.isActive, true),
                    )
                )

            if (activeIntegrations.length > 0) {
                const deliveryValues = activeIntegrations.map((integration) => ({
                    formSubmissionId: subId,
                    formIntegrationId: integration.id,
                }))
                
                await tx.insert(integrationDeliveriesTable).values(deliveryValues).onConflictDoNothing();
            }

            for (const id of uploads) await tx.execute(sql`update upload_intents set claimed=true,submission_id=${subId} where id=${id}`);
            return { submissionId: subId, values, title:form.title, duplicate:false }
        })

        let emailAccepted = false;
        if (sendCopyEmail && !duplicate) {
            try {
                const limit = await db.execute<{hits: number}>(sql`
                    insert into request_windows(bucket, hits, expires_at)
                    values (${"response-copy:" + formId}, 1, now() + interval '1 minute')
                    on conflict(bucket) do update set
                        hits = case when request_windows.expires_at <= now() then 1 else request_windows.hits + 1 end,
                        expires_at = case when request_windows.expires_at <= now() then excluded.expires_at else request_windows.expires_at end
                    returning hits
                `);
                if ((limit.rows[0]?.hits ?? Infinity) <= 5) {
                    const formTitle = title || 'Untitled Form'

                    const fields = await db
                        .select({
                            id: formFieldTable.id,
                            label: formFieldTable.label,
                        })
                        .from(formFieldTable)
                        .where(eq(formFieldTable.formId, formId))

                    const fieldMap = new Map(fields.map((f) => [f.id, f.label]))

                    const answersSummary = values.map((item) => ({
                        label: fieldMap.get(item.formFieldId) || 'Question',
                        value: formatAnswerValue(item.value),
                    }))

                    emailAccepted = await emailService.notifyRespondent({
                        email: sendCopyEmail,
                        formTitle,
                        submittedAt: new Date(),
                        answersSummary,
                    });
                }
            } catch {
                logger.error("Response copy could not be sent");
            }
        }

        return { id: submissionId, emailAccepted }
    }

    public async getFormSubmissions(payload: GetFormSubmissionsInputType) {
        const { formId, userId, cursor, limit } = await getFormSubmissionsInput.parseAsync(payload)

        // Verify form ownership
        const form = await db
            .select({ id: formsTable.id })
            .from(formsTable)
            .where(and(eq(formsTable.id, formId), eq(formsTable.createdBy, userId)))

        if (!form || form.length === 0) {
            throw new Error('Form not found or access denied')
        }

        // Apply cursor pagination
        const conditions = [eq(formSubmissionTable.formId, formId)];
        if (cursor) {
            const [stamp,id] = cursor.split("|");
            if (!stamp || !id || !/^[0-9a-f-]{36}$/i.test(id) || !/^\d{4}-\d{2}-\d{2} /.test(stamp)) throw new Error("Invalid cursor");
            conditions.push(sql`(${formSubmissionTable.createdAt},${formSubmissionTable.id}) < (${stamp}::timestamp,${id}::uuid)`);
        }

        const subs = await db
            .select({
                stamp: sql<string>`${formSubmissionTable.createdAt}::text`,
                id: formSubmissionTable.id,
                values: formSubmissionTable.values,
                createdAt: formSubmissionTable.createdAt,
            })
            .from(formSubmissionTable)
            .where(and(...conditions))
            .orderBy(desc(formSubmissionTable.createdAt),desc(formSubmissionTable.id))
            .limit(limit + 1);

        const hasNextPage = subs.length > limit;
        const pageSubs = hasNextPage ? subs.slice(0, limit) : subs;
        const last = pageSubs.at(-1);
        const nextCursor = hasNextPage && last ? last.stamp + "|" + last.id : null;

        const [fieldRows, insights] = await Promise.all([
            db
                .select({
                    id: formFieldTable.id,
                    label: formFieldTable.label,
                    labelKey: formFieldTable.labelKey,
                    type: formFieldTable.type,
                    index: formFieldTable.index,
                })
                .from(formFieldTable)
                .where(eq(formFieldTable.formId, formId))
                .orderBy(asc(formFieldTable.index)),
            db
                .select()
                .from(formSubmissionInsightsTable)
                .where(
                    and(
                        eq(formSubmissionInsightsTable.formId, formId),
                        inArray(formSubmissionInsightsTable.submissionId, pageSubs.length > 0 ? pageSubs.map(s => s.id) : [formId])
                    )
                ),
        ])

        const fieldMap = new Map(fieldRows.map((f) => [f.id, f]))
        const insightMap = new Map(insights.map((i) => [i.submissionId, i]))

        const submissions = pageSubs.map((s) => {
            const insight = insightMap.get(s.id)
            return {
                id: s.id,
                createdAt: s.createdAt,
                values: (s.values || []).filter(v => fieldMap.get(v.formFieldId)?.type !== "PASSWORD").map((v) => {
                    const f = fieldMap.get(v.formFieldId)
                    return {
                        formFieldId: v.formFieldId,
                        label: f?.label || 'Question',
                        labelKey: f?.labelKey || '',
                        type: f?.type || '',
                        value: v.value,
                    }
                }),
                insight: insight ? {
                    id: insight.id,
                    sentiment: insight.sentiment,
                    sentimentScore: insight.sentimentScore ? Number(insight.sentimentScore) : null,
                    summary: insight.summary,
                    keyTags: (insight.keyTags as string[]) || [],
                    leadScore: insight.leadScore ?? null,
                    isSpam: insight.isSpam,
                    spamReason: insight.spamReason ?? null,
                } : null,
            }
        });

        return {
            fields: fieldRows.map((f) => ({
                id: f.id,
                label: f.label,
                labelKey: f.labelKey,
                type: f.type,
            })),
            submissions,
            nextCursor,
        };
    }

    public async getAllUserSubmissions(userId: string, cursor?: string, formId?: string) {
        const conditions = [eq(formsTable.createdBy,userId)];
        if (formId) conditions.push(eq(formsTable.id,formId));
        if (cursor) {
          const [stamp,id] = cursor.split("|");
          conditions.push(sql`(${formSubmissionTable.createdAt},${formSubmissionTable.id}) < (${stamp}::timestamp,${id}::uuid)`);
        }
        const rows = await db
            .select({
                stamp: sql<string>`${formSubmissionTable.createdAt}::text`,
                id: formSubmissionTable.id,
                formId: formSubmissionTable.formId,
                formTitle: formsTable.title,
                values: formSubmissionTable.values,
                createdAt: formSubmissionTable.createdAt,
            })
            .from(formSubmissionTable)
            .innerJoin(formsTable, eq(formSubmissionTable.formId, formsTable.id))
            .where(and(...conditions))
            .orderBy(desc(formSubmissionTable.createdAt),desc(formSubmissionTable.id))

            .limit(51)
        const submissions = rows.slice(0,50);
        const last = submissions.at(-1);
        const nextCursor = rows.length>50 && last ? last.stamp+"|"+last.id : null;
        if (!last) return {submissions:[],nextCursor:null};


        const fieldRows = await db
            .select({
                id: formFieldTable.id,
                formId: formFieldTable.formId,
                label: formFieldTable.label,
                labelKey: formFieldTable.labelKey,
                type: formFieldTable.type,
                index: formFieldTable.index,
            })
            .from(formFieldTable)
            .innerJoin(formsTable, eq(formFieldTable.formId, formsTable.id))
            .where(and(eq(formsTable.createdBy,userId),inArray(formFieldTable.formId,submissions.flatMap(s=>s.formId?[s.formId]:[]))))
            .orderBy(asc(formFieldTable.index))

        const fieldMap = new Map<string, { id: string; formId: string | null; label: string; labelKey: string; type: string }>()
        const formFieldsMap = new Map<string, Array<{ id: string; label: string; labelKey: string; type: string }>>()

        for (const f of fieldRows) {
            fieldMap.set(f.id, f)
            if (f.formId) {
                const list = formFieldsMap.get(f.formId) || []
                list.push({ id: f.id, label: f.label, labelKey: f.labelKey, type: f.type })
                formFieldsMap.set(f.formId, list)
            }
        }

        const page = submissions.map((s) => {
            const enrichedValues = (s.values || []).filter(v => fieldMap.get(v.formFieldId)?.type !== "PASSWORD").map((v) => {
                const f = fieldMap.get(v.formFieldId)
                return {
                    formFieldId: v.formFieldId,
                    label: f?.label || 'Question',
                    labelKey: f?.labelKey || '',
                    type: f?.type || '',
                    value: v.value,
                }
            })

            return {
                id: s.id,
                formId: s.formId || '',
                formTitle: s.formTitle || 'Untitled Form',
                values: enrichedValues,
                fields: s.formId ? formFieldsMap.get(s.formId) || [] : [],
                createdAt: s.createdAt,
            }
        })
        return {submissions:page,nextCursor};
    }

    public async getSubmissionById(payload: GetSubmissionByIdInputType) {
        const { submissionId, userId } = await getSubmissionByIdInput.parseAsync(payload)

        const rows = await db
            .select({
                id: formSubmissionTable.id,
                formId: formSubmissionTable.formId,
                values: formSubmissionTable.values,
                createdAt: formSubmissionTable.createdAt,
            })
            .from(formSubmissionTable)
            .where(eq(formSubmissionTable.id, submissionId))

        if (!rows || rows.length === 0 || !rows[0] || !rows[0].formId) return null
        const sub = rows[0]
        const formId = sub.formId!

        // Fetch form title & description and verify ownership
        const formRows = await db
            .select({
                id: formsTable.id,
                title: formsTable.title,
                description: formsTable.description,
                isPublished: formsTable.isPublished,
            })
            .from(formsTable)
            .where(and(eq(formsTable.id, formId), eq(formsTable.createdBy, userId)))

        if (!formRows || formRows.length === 0 || !formRows[0]) {
            throw new Error('Submission not found or access denied')
        }

        const form = formRows[0]

        // Fetch form fields for question labels
        const fields = await db
            .select({
                id: formFieldTable.id,
                label: formFieldTable.label,
                labelKey: formFieldTable.labelKey,
                type: formFieldTable.type,
                description: formFieldTable.description,
                placeholder: formFieldTable.placeholder,
                options: formFieldTable.options,
                isRequired: formFieldTable.isRequired,
                index: formFieldTable.index,
            })
            .from(formFieldTable)
            .where(eq(formFieldTable.formId, formId))
            .orderBy(asc(formFieldTable.index))

        const fieldMap = new Map(fields.map((f) => [f.id, f]))

        return {
            id: sub.id,
            formId: formId,
            formTitle: form.title || 'Untitled Form',
            formDescription: form.description ?? null,
            isPublished: form.isPublished ?? false,
            createdAt: sub.createdAt,
            values: (sub.values || []).filter(v => fieldMap.get(v.formFieldId)?.type !== "PASSWORD").map((v) => {
                const f = fieldMap.get(v.formFieldId)
                return {
                    formFieldId: v.formFieldId,
                    label: f?.label || 'Question',
                    labelKey: f?.labelKey || '',
                    type: f?.type || '',
                    value: v.value,
                }
            }),
            fields: fields || [],
        }
    }

    public async deleteSubmission(payload: { submissionId: string; userId: string }) {
        const { submissionId, userId } = payload

        const rows = await db
            .select({
                id: formSubmissionTable.id,
                formId: formSubmissionTable.formId,
                values: formSubmissionTable.values,
            })
            .from(formSubmissionTable)
            .where(eq(formSubmissionTable.id, submissionId))

        if (!rows || rows.length === 0 || !rows[0] || !rows[0].formId) {
            throw new Error("Submission not found")
        }

        const sub = rows[0]
        const formId = sub.formId!

        // Verify form ownership
        const formRows = await db
            .select({ id: formsTable.id })
            .from(formsTable)
            .where(and(eq(formsTable.id, formId), eq(formsTable.createdBy, userId)))

        if (!formRows || formRows.length === 0) {
            throw new Error("Submission not found or access denied")
        }

        // Remote cleanup uses server-owned attachment records in the worker.
        const result = await db
            .delete(formSubmissionTable)
            .where(eq(formSubmissionTable.id, submissionId))
            .returning({ id: formSubmissionTable.id })

        return { id: result[0]?.id }
    }
}

export default FormSubmissionService;
