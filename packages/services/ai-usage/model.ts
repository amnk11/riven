import { z } from "zod";

export const recordUsageInput = z.object({
  userId: z.string(),
  formId: z.string().uuid().optional().nullable(),
  actionType: z.enum(["GENERATE_FORM", "EDIT_FORM", "OPTIMIZE_FORM", "ANALYZE_SUBMISSION", "GENERATE_DIGEST", "QUERY_SUBMISSIONS"]),
  provider: z.string(),
  model: z.string(),
  inputTokens: z.number().default(0),
  outputTokens: z.number().default(0),
  totalTokens: z.number().default(0),
  estimatedCostUsd: z.number().default(0),
  latencyMs: z.number().default(0),
  status: z.enum(["SUCCESS", "FAILED"]).default("SUCCESS"),
  fallbackUsed: z.boolean().default(false),
  meta: z.record(z.string(), z.unknown()).optional().nullable(),
});

export type RecordUsageInputType = z.infer<typeof recordUsageInput>;

export const checkQuotaInput = z.object({
  userId: z.string(),
  actionType: z.enum(["GENERATE_FORM", "EDIT_FORM", "ANALYZE_SUBMISSION"]),
});

export type CheckQuotaInputType = z.infer<typeof checkQuotaInput>;
