import { z } from 'zod'

export const submitFormInput = z.object({
    formId: z.string().uuid().describe('UUID of the form being submitted'),
    attemptId: z.string().uuid().optional(),
    values: z.array(z.object({
        formFieldId: z.string().uuid().describe('UUID of the form field'),
        value: z.string().max(10000).describe('Answer value for this field'),
    })).max(200, 'Cannot submit more than 200 fields'),
    sendCopyEmail: z.string().email().max(255).optional().describe('Email address to send a response summary copy to'),
})

export type SubmitFormInputType = z.infer<typeof submitFormInput>

export const getFormSubmissionsInput = z.object({
    formId: z.string().uuid().describe('UUID of the form'),
    userId: z.string().describe('UUID of the requesting user'),
    cursor: z.string().optional(),
    limit: z.number().default(50),
})

export type GetFormSubmissionsInputType = z.infer<typeof getFormSubmissionsInput>

export const getSubmissionByIdInput = z.object({
    submissionId: z.string().uuid().describe('UUID of the submission'),
    userId: z.string().describe('UUID of the requesting user'),
})

export type GetSubmissionByIdInputType = z.infer<typeof getSubmissionByIdInput>
