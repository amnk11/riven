import { z } from 'zod'

import { initialFieldSchema as initialFieldModel } from "@repo/services/form/model";

export const createFormInputModel = z.object({
    title: z.string().max(55).describe('Title of the form'),
    description: z.string().max(300).optional().describe('Description of the form'),
    presentationMode: z.string().optional().describe('Presentation mode (classic or conversational)'),
    theme: z.unknown().nullable().optional().describe('Theme configuration'),
    requestId: z.string().uuid().optional(),
    initialFields: z.array(initialFieldModel).optional().describe('Initial fields to seed from template'),
})

export const createFormOutputModel = z.object({
    id: z.string().describe('ID of the created form'),
})

export const listFormsOutputModel = z.array(
    z.object({
        id: z.string().describe('ID of the form'),
        title: z.string().describe('Title of the form'),
        description: z.string().max(300).nullable().optional().describe('Description of the form'),
        isPublished: z.boolean().describe('Published status flag'),
        presentationMode: z.string().nullable().optional().describe('Presentation mode'),
        theme: z.unknown().nullable().optional().describe('Theme configuration'),
        createdAt: z.coerce.date().nullable().optional().describe('Creation timestamp'),
        updatedAt: z.coerce.date().nullable().optional().describe('Last updated timestamp'),
        submissionCount: z.number().optional().describe('Number of submissions received'),
    })
)

// Form Field models
const fieldTypeEnum = z.enum([
    'SHORT_TEXT',
    'LONG_TEXT',
    'EMAIL',
    'NUMBER',
    'PHONE',
    'URL',
    'SINGLE_SELECT',
    'MULTI_SELECT',
    'CHECKBOX',
    'RATING',
    'DATE',
    'TIME',
    'FILE_UPLOAD',
    'TEXT',
    'YES_NO',
    'PASSWORD',
])

const formFieldObject = z.object({
    id: z.string().describe('ID of the field'),
    label: z.string().describe('Display label'),
    labelKey: z.string().describe('Immutable slug key'),
    type: z.string().describe('Field type string'),
    description: z.string().nullable().optional(),
    placeholder: z.string().nullable().optional(),
    options: z.any().nullable().optional(),
    logicRules: z.any().nullable().optional(),
    visibilityRules: z.any().nullable().optional(),
    visibilityLogicOperator: z.enum(["AND", "OR"]).nullable().optional(),
    isRequired: z.boolean().nullable().optional(),
    index: z.string().describe('Fractional index for ordering'),
})

export const createFieldInputModel = z.object({
    formId: z.string().uuid().describe('UUID of the form'),
    label: z.string().max(100).describe('Display label for the field'),
    type: fieldTypeEnum.describe('Type of the field'),
    description: z.string().optional(),
    placeholder: z.string().optional(),
    options: z.array(z.string()).optional(),
    logicRules: z.any().optional(),
    visibilityRules: z.any().optional(),
    visibilityLogicOperator: z.enum(["AND", "OR"]).optional(),
    isRequired: z.boolean().optional().default(false),
})

export const createFieldOutputModel = z.object({
    id: z.string(),
    labelKey: z.string(),
    index: z.string(),
})

export const updateFieldInputModel = z.object({
    fieldId: z.string().uuid().describe('UUID of the field to update'),
    label: z.string().max(100).optional(),
    type: fieldTypeEnum.optional(),
    description: z.string().nullable().optional(),
    placeholder: z.string().nullable().optional(),
    options: z.array(z.string()).nullable().optional(),
    logicRules: z.any().nullable().optional(),
    visibilityRules: z.any().nullable().optional(),
    visibilityLogicOperator: z.enum(["AND", "OR"]).nullable().optional(),
    isRequired: z.boolean().optional(),
    index: z.string().optional(),
})

export const updateFieldOutputModel = z.object({
    id: z.string(),
})

export const reorderFieldsInputModel = z.object({
    formId: z.string().uuid().describe('UUID of the form'),
    fieldId: z.string().uuid().describe('UUID of the moved field'),
    newIndex: z.string().describe('New fractional index'),
    orderedFieldIds: z.array(z.string().uuid()).optional().describe('Ordered array of field IDs for fallback full re-indexing'),
})

export const reorderFieldsOutputModel = z.object({
    success: z.boolean(),
    updatedFields: z.array(z.object({
        id: z.string(),
        index: z.string(),
    })),
})

export const deleteFieldInputModel = z.object({
    fieldId: z.string().uuid().describe('UUID of the field to delete'),
})

export const deleteFieldOutputModel = z.object({
    id: z.string(),
})

export const getFieldsInputModel = z.object({
    formId: z.string().uuid().describe('UUID of the form'),
})

export const getFieldsOutputModel = z.array(formFieldObject)

export const getFormInputModel = z.object({
    formId: z.string().uuid().describe('UUID of the form'),
})

export const getFormOutputModel = z.object({
    id: z.string(),
    title: z.string(),
    description: z.string().nullable().optional(),
    isPublished: z.boolean().nullable().optional(),
    presentationMode: z.string().nullable().optional(),
    theme: z.unknown().nullable().optional(),
    visualFlow: z.unknown().nullable().optional(),
    createdAt: z.unknown().nullable().optional(),
    updatedAt: z.unknown().nullable().optional(),
    fields: z.array(formFieldObject),
}).nullable()

export const getOwnerFormInputModel = getFormInputModel
export const getOwnerFormOutputModel = getFormOutputModel

export const togglePublishInputModel = z.object({
    formId: z.string().uuid().describe('UUID of the form'),
    isPublished: z.boolean().describe('Published status flag'),
})

export const togglePublishOutputModel = z.object({
    id: z.string(),
    isPublished: z.boolean(),
})

export const submitFormInputModel = z.object({
    formId: z.string().uuid().describe('UUID of the form being submitted'),
    attemptId: z.string().uuid().optional(),
    values: z.array(z.object({
        formFieldId: z.string().uuid().describe('UUID of the form field'),
        value: z.string().max(10000).describe('Answer value for this field'),
    })).max(200),
    sendCopyEmail: z.string().email().max(255).optional().describe('Email address to send a response copy to'),
})

export const submitFormOutputModel = z.object({
    id: z.string().describe('ID of the created submission'),
    emailAccepted: z.boolean(),
})

export const getFormSubmissionsInputModel = z.object({
    formId: z.string().uuid().describe('UUID of the form'),
    cursor: z.string().optional().describe('Cursor for pagination (submission createdAt ISO string)'),
    limit: z.number().int().min(1).max(100).default(50).describe('Page size limit'),
})

export const getFormSubmissionsOutputModel = z.object({
    fields: z.array(z.object({
        id: z.string(),
        label: z.string(),
        labelKey: z.string().optional(),
        type: z.string().optional(),
    })).optional(),
    submissions: z.array(
        z.object({
            id: z.string(),
            createdAt: z.coerce.date().nullable().optional(),
            values: z.array(z.object({
                formFieldId: z.string(),
                label: z.string().optional(),
                labelKey: z.string().optional(),
                type: z.string().optional(),
                value: z.string(),
            })).nullable(),
            insight: z.object({
                id: z.string().optional(),
                sentiment: z.string(),
                sentimentScore: z.coerce.number().optional().nullable(),
                summary: z.string(),
                keyTags: z.array(z.string()).optional().nullable(),
                leadScore: z.number().optional().nullable(),
                isSpam: z.boolean(),
                spamReason: z.string().optional().nullable(),
            }).optional().nullable(),
        })
    ),
    nextCursor: z.string().optional().nullable(),
})

export const deleteFormInputModel = z.object({
    formId: z.string().uuid().describe('UUID of the form to delete'),
})

export const deleteFormOutputModel = z.object({
    id: z.string().describe('ID of the deleted form'),
})

export const getAllUserSubmissionsOutputModel = z.array(
    z.object({
        id: z.string(),
        formId: z.string(),
        formTitle: z.string(),
        createdAt: z.coerce.date().nullable().optional(),
        values: z.array(z.object({
            formFieldId: z.string(),
            label: z.string().optional(),
            labelKey: z.string().optional(),
            type: z.string().optional(),
            value: z.string(),
        })).nullable(),
        fields: z.array(z.object({
            id: z.string(),
            label: z.string(),
            labelKey: z.string().optional(),
            type: z.string().optional(),
        })).optional(),
    })
)

export const getSubmissionByIdInputModel = z.object({
    submissionId: z.string().uuid().describe('UUID of the submission'),
})

export const getSubmissionByIdOutputModel = z.object({
    id: z.string(),
    formId: z.string(),
    formTitle: z.string(),
    formDescription: z.string().nullable().optional(),
    isPublished: z.boolean(),
    createdAt: z.coerce.date().nullable().optional(),
    values: z.array(z.object({
        formFieldId: z.string(),
        label: z.string().optional(),
        labelKey: z.string().optional(),
        type: z.string().optional(),
        value: z.string(),
    })).nullable(),
    fields: z.array(formFieldObject),
}).nullable()

export const updateFormInputModel = z.object({
    formId: z.string().uuid().describe('UUID of the form to update'),
    title: z.string().min(1).max(55).optional().describe('Title of the form'),
    description: z.string().max(300).nullable().optional().describe('Description of the form'),
    presentationMode: z.string().optional().describe('Presentation mode'),
    theme: z.unknown().nullable().optional().describe('Theme configuration'),
    visualFlow: z.unknown().nullable().optional().describe('Visual Flow metadata'),
})

export const updateFormOutputModel = z.object({
    id: z.string(),
    title: z.string(),
    description: z.string().nullable().optional(),
    presentationMode: z.string().nullable().optional(),
    theme: z.unknown().nullable().optional(),
    visualFlow: z.unknown().nullable().optional(),
})

export const getUploadAuthOutputModel = z.object({
    token: z.string(),
    expire: z.number(),
    signature: z.string(),
    publicKey: z.string(),
    urlEndpoint: z.string(),
})

export const deleteSubmissionInputModel = z.object({
    submissionId: z.string().uuid().describe('UUID of the submission to delete'),
})

export const deleteSubmissionOutputModel = z.object({
    id: z.string().optional(),
})

export const deleteUploadedFileInputModel = z.object({
    fileId: z.string().min(1).max(200).regex(/^[a-zA-Z0-9_\-.:]+$/, 'Invalid file ID format').describe('ImageKit file ID to delete'),
})

export const deleteUploadedFileOutputModel = z.object({
    success: z.boolean(),
})