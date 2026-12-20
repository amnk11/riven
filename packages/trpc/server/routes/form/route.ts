import {db,sql} from "@repo/database";
import { z } from "zod";
import { TRPCError } from "@trpc/server";
import { authenticatedProcedure, publicProcedure, router } from "../../trpc";
import { generatePath } from "../../utils/path-generator";
import { formService, formFieldService, formSubmissionService } from "../../services";
import {
    createFormInputModel, createFormOutputModel, listFormsOutputModel,
    togglePublishInputModel, togglePublishOutputModel,
    createFieldInputModel, createFieldOutputModel,
    updateFieldInputModel, updateFieldOutputModel,
    reorderFieldsInputModel, reorderFieldsOutputModel,
    deleteFieldInputModel, deleteFieldOutputModel,
    getFieldsInputModel, getFieldsOutputModel,
    getFormInputModel, getFormOutputModel,
    getOwnerFormInputModel, getOwnerFormOutputModel,
    submitFormInputModel, submitFormOutputModel,
    getFormSubmissionsInputModel, getFormSubmissionsOutputModel,
    deleteFormInputModel, deleteFormOutputModel,
    getAllUserSubmissionsOutputModel,
    getSubmissionByIdInputModel, getSubmissionByIdOutputModel,
    updateFormInputModel, updateFormOutputModel,
    deleteSubmissionInputModel, deleteSubmissionOutputModel,
} from "./model";

const TAGS = ["Form"];
const getPath = generatePath("/form");

export const formRouter = router({
    submissionActivity: authenticatedProcedure.query(async ({ctx}) => {
        const result = await db.execute<{day:string;responses:number}>(sql`select to_char(s.created_at,'YYYY-MM-DD') as day,count(*)::int as responses
          from form_submissions s join forms f on f.id=s.form_id where f.created_by=${ctx.user.id}
          and s.created_at>=current_date-interval '90 days' group by 1`);
        return result.rows;
    }),
    getAllUserSubmissions: authenticatedProcedure.meta({
        openapi: {
            method: 'GET',
            path: getPath('/getAllUserSubmissions'),
            tags: TAGS,
            protect: true,
        }
    })
        .input(z.object({cursor:z.string().max(100).optional(),formId:z.uuid().optional()}).optional())
        .output(z.object({submissions:getAllUserSubmissionsOutputModel,nextCursor:z.string().nullable()}))
        .query(async ({ ctx,input }) => {
            return formSubmissionService.getAllUserSubmissions(ctx.user.id,input?.cursor,input?.formId)
        }),

    getSubmissionById: authenticatedProcedure.meta({
        openapi: {
            method: 'GET',
            path: getPath('/getSubmissionById'),
            tags: TAGS,
            protect: true,
        }
    })
        .input(getSubmissionByIdInputModel)
        .output(getSubmissionByIdOutputModel)
        .query(async ({ input, ctx }) => {
            return formSubmissionService.getSubmissionById({ submissionId: input.submissionId, userId: ctx.user.id })
        }),
    updateForm: authenticatedProcedure.meta({
        openapi: {
            method: 'POST',
            path: getPath('/updateForm'),
            tags: TAGS,
            protect: true,
        }
    })
        .input(updateFormInputModel)
        .output(updateFormOutputModel)
        .mutation(async ({ input, ctx }) => {
            return formService.updateForm({
                ...input,
                userId: ctx.user.id,
                theme: input.theme as Record<string, unknown> | null | undefined,
            })
        }),

    deleteForm: authenticatedProcedure.meta({
        openapi: {
            method: 'POST',
            path: getPath('/deleteForm'),
            tags: TAGS,
            protect: true,
        }
    })
        .input(deleteFormInputModel)
        .output(deleteFormOutputModel)
        .mutation(async ({ input, ctx }) => {
            return formService.deleteForm({ ...input, userId: ctx.user.id })
        }),
    createForm: authenticatedProcedure.meta({
        openapi: {
            method: 'POST',
            path: getPath('/createForm'),
            tags: TAGS,
            protect: true
        }
    })
        .input(createFormInputModel)
        .output(createFormOutputModel)
        .mutation(async ({ input, ctx }) => {
            const { title, description, presentationMode, theme, initialFields, requestId } = input

            const { id } = await formService.createForm({
                title,
                description,
                presentationMode,
                theme: theme as Record<string, unknown> | undefined,
                initialFields,
                requestId,
                createdBy: ctx.user.id,
            })

            return { id }
        }),

    listForms: authenticatedProcedure.meta({
        openapi: {
            method: 'POST',
            path: getPath('/listForms'),
            tags: TAGS,
            protect: true,
        }
    })
        .input(z.undefined())
        .output(listFormsOutputModel)
        .query(async ({ ctx }) => {
            const forms = await formService.listFormsByUserId({ userId: ctx.user.id })
            return forms
        }),

    togglePublish: authenticatedProcedure.meta({
        openapi: {
            method: 'POST',
            path: getPath('/togglePublish'),
            tags: TAGS,
            protect: true,
        }
    })
        .input(togglePublishInputModel)
        .output(togglePublishOutputModel)
        .mutation(async ({ input, ctx }) => {
            return formService.togglePublishForm({ ...input, userId: ctx.user.id })
        }),

    getFields: authenticatedProcedure.meta({
        openapi: {
            method: 'POST',
            path: getPath('/getFields'),
            tags: TAGS,
            protect: true,
        }
    })
        .input(getFieldsInputModel)
        .output(getFieldsOutputModel)
        .query(async ({ input, ctx }) => {
            return formFieldService.getFields({ formId: input.formId, userId: ctx.user.id })
        }),

    createField: authenticatedProcedure.meta({
        openapi: {
            method: 'POST',
            path: getPath('/createField'),
            tags: TAGS,
            protect: true,
        }
    })
        .input(createFieldInputModel)
        .output(createFieldOutputModel)
        .mutation(async ({ input, ctx }) => {
            return formFieldService.createField({ ...input, userId: ctx.user.id })
        }),

    updateField: authenticatedProcedure.meta({
        openapi: {
            method: 'POST',
            path: getPath('/updateField'),
            tags: TAGS,
            protect: true,
        }
    })
        .input(updateFieldInputModel)
        .output(updateFieldOutputModel)
        .mutation(async ({ input, ctx }) => {
            return formFieldService.updateField({ ...input, userId: ctx.user.id })
        }),

    reorderFields: authenticatedProcedure.meta({
        openapi: {
            method: 'POST',
            path: getPath('/reorderFields'),
            tags: TAGS,
            protect: true,
        }
    })
        .input(reorderFieldsInputModel)
        .output(reorderFieldsOutputModel)
        .mutation(async ({ input, ctx }) => {
            return formFieldService.reorderFields({ ...input, userId: ctx.user.id })
        }),

    deleteField: authenticatedProcedure.meta({
        openapi: {
            method: 'POST',
            path: getPath('/deleteField'),
            tags: TAGS,
            protect: true,
        }
    })
        .input(deleteFieldInputModel)
        .output(deleteFieldOutputModel)
        .mutation(async ({ input, ctx }) => {
            return formFieldService.deleteField({ ...input, userId: ctx.user.id })
        }),

    getForm: publicProcedure.meta({
        openapi: {
            method: 'GET',
            path: getPath('/getForm'),
            tags: TAGS,
        }
    })
        .input(getFormInputModel)
        .output(getFormOutputModel)
        .query(async ({ input }) => {
            const form = await formService.getPublicFormById({ formId: input.formId })
            if (!form) {
                throw new TRPCError({
                    code: 'NOT_FOUND',
                    message: 'Form not found or is not published',
                })
            }
            return form
        }),

    getOwnerForm: authenticatedProcedure.meta({
        openapi: {
            method: 'GET',
            path: getPath('/getOwnerForm'),
            tags: TAGS,
            protect: true,
        }
    })
        .input(getOwnerFormInputModel)
        .output(getOwnerFormOutputModel)
        .query(async ({ input, ctx }) => {
            const form = await formService.getOwnerFormById({ formId: input.formId, userId: ctx.user.id })
            if (!form) {
                throw new TRPCError({
                    code: 'NOT_FOUND',
                    message: 'Form not found or access denied',
                })
            }
            return form
        }),

    submitForm: publicProcedure.meta({
        openapi: {
            method: 'POST',
            path: getPath('/submitForm'),
            tags: TAGS,
        }
    })
        .input(submitFormInputModel)
        .output(submitFormOutputModel)
        .mutation(async ({ input }) => {
            return formSubmissionService.submitForm(input)
        }),

    getFormSubmissions: authenticatedProcedure.meta({
        openapi: {
            method: 'GET',
            path: getPath('/getFormSubmissions'),
            tags: TAGS,
            protect: true,
        }
    })
        .input(getFormSubmissionsInputModel)
        .output(getFormSubmissionsOutputModel)
        .query(async ({ input, ctx }) => {
            return formSubmissionService.getFormSubmissions({ 
                formId: input.formId, 
                userId: ctx.user.id,
                cursor: input.cursor,
                limit: input.limit 
            })
        }),

    deleteSubmission: authenticatedProcedure.meta({
        openapi: {
            method: 'POST',
            path: getPath('/deleteSubmission'),
            tags: TAGS,
            protect: true,
        }
    })
        .input(deleteSubmissionInputModel)
        .output(deleteSubmissionOutputModel)
        .mutation(async ({ input, ctx }) => {
            return formSubmissionService.deleteSubmission({ submissionId: input.submissionId, userId: ctx.user.id })
        }),

})
