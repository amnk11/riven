import { fieldTypeEnum } from "@repo/database/models/form-field";
import { z } from "zod";
import { generatedFormSchema } from "@repo/ai";

const visibilityRuleModel = z.object({
  id: z.string().optional().nullable(),
  sourceFieldKey: z.string().optional().nullable(),
  sourceFieldId: z.string().optional().nullable(),
  operator: z.string().default("EQUALS"),
  value: z.string().optional().nullable(),
});

export const generateFormInputModel = z.object({
  prompt: z
    .string()
    .min(5, "Prompt must be at least 5 characters long")
    .max(2000, "Prompt cannot exceed 2000 characters")
    .describe("Natural language description of the form to generate"),
  presentationMode: z
    .enum(["classic", "conversational"])
    .optional()
    .describe("Preferred presentation mode"),
  requestId: z.string().optional().describe("Client-side request idempotency ID"),
});

export const generateFormOutputModel = z.object({
  form: generatedFormSchema as z.ZodType<z.output<typeof generatedFormSchema>>,
  usage: z.object({
    provider: z.string(),
    model: z.string(),
    inputTokens: z.number(),
    outputTokens: z.number(),
    totalTokens: z.number(),
  }),
  latencyMs: z.number(),
  fallbackUsed: z.boolean(),
  estimatedCostUsd: z.number(),
});

export const createFormFromAIInputModel = z.object({
  title: z.string().min(1).max(55).describe("Title of the form"),
  description: z.string().max(300).optional().nullable().describe("Description of the form"),
  presentationMode: z.enum(["classic", "conversational"]).default("classic"),
  theme: z.record(z.string(), z.unknown()).optional().nullable().describe("Theme configuration"),
  fields: z
    .array(
      z.object({
        label: z.string().min(1).max(100),
        type: z.enum(fieldTypeEnum.enumValues),
        description: z.string().max(300).optional().nullable(),
        placeholder: z.string().max(300).optional().nullable(),
        options: z.array(z.string().max(100)).max(50).optional().nullable(),
        isRequired: z.boolean().optional().nullable(),
        visibilityRules: z.array(visibilityRuleModel).optional().nullable(),
        visibilityLogicOperator: z.enum(["AND", "OR"]).optional().nullable(),
      })
    )
    .min(1)
    .max(50)
    .describe("Array of generated fields to persist"),
});

export const createFormFromAIOutputModel = z.object({
  id: z.string().describe("ID of the newly created form"),
});

export const editFormInputModel = z.object({
  formId: z.string().uuid().describe("UUID of the existing form being edited"),
  instruction: z
    .string()
    .min(3, "Edit instruction must be at least 3 characters")
    .max(1000, "Edit instruction cannot exceed 1000 characters")
    .describe("Natural language instruction to modify the form"),
  requestId: z.string().optional().describe("Client-side request idempotency ID"),
});

export const editFormOutputModel = z.object({
  diff: z.any().describe("Validated diff containing actions, added, modified, and removed fields"),
  usage: z.object({
    provider: z.string(),
    model: z.string(),
    inputTokens: z.number(),
    outputTokens: z.number(),
    totalTokens: z.number(),
  }),
  latencyMs: z.number(),
  fallbackUsed: z.boolean(),
  estimatedCostUsd: z.number(),
});

export const applyEditInputModel = z.object({
  formId: z.string().uuid().describe("UUID of the form"),
  diff: z.object({
    summary: z.string(),
    actions: z.array(z.string()).optional().nullable(),
    addedFields: z
      .array(
        z.object({
          label: z.string().min(1).max(100),
          type: z.string(),
          description: z.string().max(300).optional().nullable(),
          placeholder: z.string().max(300).optional().nullable(),
          options: z.array(z.string().max(100)).max(50).optional().nullable(),
          isRequired: z.boolean().optional().nullable(),
          visibilityRules: z.array(visibilityRuleModel).optional().nullable(),
          visibilityLogicOperator: z.enum(["AND", "OR"]).optional().nullable(),
        })
      )
      .optional()
      .nullable(),
    removedFieldKeys: z.array(z.string()).optional().nullable(),
    modifiedFields: z
      .array(
        z.object({
          key: z.string().optional().nullable(),
          label: z.string().optional().nullable(),
          type: z.string().optional().nullable(),
          description: z.string().max(300).optional().nullable(),
          placeholder: z.string().max(300).optional().nullable(),
          options: z.array(z.string().max(100)).max(50).optional().nullable(),
          isRequired: z.boolean().optional().nullable(),
          visibilityRules: z.array(visibilityRuleModel).optional().nullable(),
          visibilityLogicOperator: z.enum(["AND", "OR"]).optional().nullable(),
        })
      )
      .optional()
      .nullable(),
    titleUpdate: z.string().max(55).optional().nullable(),
    descriptionUpdate: z.string().max(300).optional().nullable(),
    presentationModeUpdate: z.enum(["classic", "conversational"]).optional().nullable(),
  }),
});

export const applyEditOutputModel = z.object({
  success: z.boolean(),
  snapshotId: z.string().optional(),
});

export const undoEditInputModel = z.object({
  formId: z.string().uuid().describe("UUID of the form to revert to previous pre-AI snapshot"),
});

export const undoEditOutputModel = z.object({
  success: z.boolean(),
});

export const getUserQuotaOutputModel = z.object({
  planId: z.string(),
  generations: z.object({
    limit: z.number(),
    used: z.number(),
    remaining: z.number(),
  }),
  edits: z.object({
    limit: z.number(),
    used: z.number(),
    remaining: z.number(),
  }),
});

// Submission Intelligence
export const analyzeSubmissionInputModel = z.object({
  submissionId: z.string().uuid(),
});

export const analyzeSubmissionOutputModel = z.object({
  insight: z.object({
    id: z.string().optional(),
    submissionId: z.string().optional(),
    formId: z.string().optional(),
    sentiment: z.string(),
    sentimentScore: z.coerce.number().optional().nullable(),
    summary: z.string(),
    keyTags: z.array(z.string()).optional().nullable(),
    leadScore: z.number().optional().nullable(),
    isSpam: z.boolean(),
    spamReason: z.string().optional().nullable(),
    createdAt: z.coerce.date().optional().nullable(),
  }),
  cached: z.boolean().optional(),
});

export const getSubmissionInsightInputModel = z.object({
  submissionId: z.string().uuid(),
});

export const getSubmissionInsightOutputModel = z.object({
  insight: z.object({
    id: z.string().optional(),
    submissionId: z.string().optional(),
    formId: z.string().optional(),
    sentiment: z.string(),
    sentimentScore: z.coerce.number().optional().nullable(),
    summary: z.string(),
    keyTags: z.array(z.string()).optional().nullable(),
    leadScore: z.number().optional().nullable(),
    isSpam: z.boolean(),
    spamReason: z.string().optional().nullable(),
    createdAt: z.coerce.date().optional().nullable(),
  }).nullable(),
});

export const batchAnalyzeInputModel = z.object({
  formId: z.string().uuid(),
});

export const batchAnalyzeOutputModel = z.object({
  jobId: z.string().uuid(),
});

export const getFormDigestInputModel = z.object({
  formId: z.string().uuid(),
});

export const getFormDigestOutputModel = z.object({
  digest: z.any(),
  cached: z.boolean(),
});

export const generateFormDigestInputModel = z.object({
  formId: z.string().uuid(),
});

export const chatWithSubmissionsInputModel = z.object({
  formId: z.string().uuid(),
  question: z.string().min(3).max(1000),
});

export const chatWithSubmissionsOutputModel = z.object({
  answer: z.string(),
  citedSubmissionIds: z.array(z.string()).optional(),
  highlights: z.array(z.string()).optional(),
});
