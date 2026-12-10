import { enqueueSubmissionJob, getSubmissionJob } from "@repo/services/submission-intelligence/jobs";
import { z } from "zod";
import { TRPCError } from "@trpc/server";
import { authenticatedProcedure, router } from "../../trpc";
import { generatePath } from "../../utils/path-generator";
import { aiService, formService, aiUsageService, submissionIntelligenceService } from "../../services";
import {
  generateFormInputModel,
  generateFormOutputModel,
  createFormFromAIInputModel,
  createFormFromAIOutputModel,
  editFormInputModel,
  editFormOutputModel,
  applyEditInputModel,
  applyEditOutputModel,
  undoEditInputModel,
  undoEditOutputModel,
  getUserQuotaOutputModel,
  analyzeSubmissionInputModel,
  analyzeSubmissionOutputModel,
  getSubmissionInsightInputModel,
  getSubmissionInsightOutputModel,
  batchAnalyzeInputModel,
  batchAnalyzeOutputModel,
  getFormDigestInputModel,
  getFormDigestOutputModel,
  generateFormDigestInputModel,
  chatWithSubmissionsInputModel,
  chatWithSubmissionsOutputModel,
} from "./model";
import { AIError, AIValidationError, AIPromptInjectionError, AIRateLimitError } from "@repo/ai";
import { logger } from "@repo/logger";

const TAGS = ["AI"];
const getPath = generatePath("/ai");

export const aiRouter = router({
  getUserQuota: authenticatedProcedure
    .meta({
      openapi: {
        method: "GET",
        path: getPath("/getUserQuota"),
        tags: TAGS,
        protect: true,
      },
    })
    .output(getUserQuotaOutputModel)
    .query(async ({ ctx }) => {
      const [genQuota, editQuota] = await Promise.all([
        aiUsageService.checkQuota({
          userId: ctx.user.id,
          actionType: "GENERATE_FORM",
        }),
        aiUsageService.checkQuota({
          userId: ctx.user.id,
          actionType: "EDIT_FORM",
        }),
      ]);

      return {
        planId: genQuota.planId,
        generations: {
          limit: genQuota.limit,
          used: genQuota.used,
          remaining: genQuota.remaining,
        },
        edits: {
          limit: editQuota.limit,
          used: editQuota.used,
          remaining: editQuota.remaining,
        },
      };
    }),

  generateForm: authenticatedProcedure
    .meta({
      openapi: {
        method: "POST",
        path: getPath("/generateForm"),
        tags: TAGS,
        protect: true,
      },
    })
    .input(generateFormInputModel)
    .output(generateFormOutputModel)
    .mutation(async ({ input, ctx }) => {
      // 1. Quota check
      const quota = await aiUsageService.checkQuota({
        userId: ctx.user.id,
        actionType: "GENERATE_FORM",
      });

      if (!quota.allowed) {
        throw new TRPCError({
          code: "FORBIDDEN",
          message: `Monthly AI form generation limit reached (${quota.limit}/${quota.limit}). Please upgrade your plan or wait for the next billing cycle.`,
        });
      }

      try {
        await aiUsageService.reserve(ctx.user.id, "GENERATE_FORM");
        const result = await aiService.generateForm({
          prompt: input.prompt,
          presentationMode: input.presentationMode,
          requestId: input.requestId || crypto.randomUUID(),
        });

        // Record usage to ledger
        await aiUsageService.recordUsage({
          userId: ctx.user.id,
          actionType: "GENERATE_FORM",
          provider: result.response.provider,
          model: result.response.model,
          inputTokens: result.response.usage.inputTokens,
          outputTokens: result.response.usage.outputTokens,
          totalTokens: result.response.usage.totalTokens,
          estimatedCostUsd: result.response.estimatedCost.totalCostUsd,
          latencyMs: result.response.latencyMs,
          status: "SUCCESS",
          fallbackUsed: result.fallbackUsed,
        });

        return {
          form: result.form,
          usage: {
            provider: result.response.provider,
            model: result.response.model,
            inputTokens: result.response.usage.inputTokens,
            outputTokens: result.response.usage.outputTokens,
            totalTokens: result.response.usage.totalTokens,
          },
          latencyMs: result.response.latencyMs,
          fallbackUsed: result.fallbackUsed,
          estimatedCostUsd: result.response.estimatedCost.totalCostUsd,
        };
      } catch (err: unknown) {
        logger.error("AI form generation failed", {
          userId: ctx.user.id,
        });

        if (err instanceof AIPromptInjectionError) {
          throw new TRPCError({
            code: "BAD_REQUEST",
            message: "Input flagged by safety checks",
          });
        }

        if (err instanceof AIValidationError) {
          throw new TRPCError({
            code: "BAD_REQUEST",
            message: "Form validation failed",
          });
        }

        if (err instanceof AIRateLimitError) {
          throw new TRPCError({
            code: "TOO_MANY_REQUESTS",
            message: "AI provider rate limit reached. Please wait a moment and try again.",
          });
        }

        if (err instanceof AIError) {
          throw new TRPCError({
            code: "INTERNAL_SERVER_ERROR",
            message: "Failed to generate form with AI",
          });
        }

        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "An unexpected error occurred while generating the form",
        });
      }
    }),

  createFormFromAI: authenticatedProcedure
    .meta({
      openapi: {
        method: "POST",
        path: getPath("/createFormFromAI"),
        tags: TAGS,
        protect: true,
      },
    })
    .input(createFormFromAIInputModel)
    .output(createFormFromAIOutputModel)
    .mutation(async ({ input, ctx }) => {
      const { title, description, presentationMode, theme, fields } = input;

      const initialFields = fields.map((f) => ({
        label: f.label,
        type: f.type,
        description: f.description ?? undefined,
        placeholder: f.placeholder ?? undefined,
        options: f.options ? f.options.filter(Boolean) : undefined,
        isRequired: f.isRequired ?? false,
        visibilityRules: f.visibilityRules ?? undefined,
        visibilityLogicOperator: f.visibilityLogicOperator ?? "AND",
      }));

      const created = await formService.createForm({
        title,
        description: description ?? undefined,
        presentationMode: presentationMode || "classic",
        theme: (theme as Record<string, unknown>) ?? undefined,
        initialFields,
        createdBy: ctx.user.id,
      });

      return { id: created.id };
    }),

  editForm: authenticatedProcedure
    .meta({
      openapi: {
        method: "POST",
        path: getPath("/editForm"),
        tags: TAGS,
        protect: true,
      },
    })
    .input(editFormInputModel)
    .output(editFormOutputModel)
    .mutation(async ({ input, ctx }) => {
      // 1. Quota check
      const quota = await aiUsageService.checkQuota({
        userId: ctx.user.id,
        actionType: "EDIT_FORM",
      });

      if (!quota.allowed) {
        throw new TRPCError({
          code: "FORBIDDEN",
          message: `Monthly AI form edit limit reached (${quota.limit}/${quota.limit}). Please upgrade your plan or wait for the next cycle.`,
        });
      }

      // 2. Ownership & Form retrieval
      let formRecord;
      let fields;
      try {
        const res = await aiUsageService.getFormForAI({
          formId: input.formId,
          userId: ctx.user.id,
        });
        formRecord = res.form;
        fields = res.fields;
      } catch (err) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Form not found or you do not have permission to edit it",
        });
      }

      try {
        await aiUsageService.reserve(ctx.user.id, "EDIT_FORM");
        const result = await aiService.editForm({
          form: {
            title: formRecord.title,
            description: formRecord.description ?? undefined,
            presentationMode: (formRecord.presentationMode as any) || "classic",
            fields: fields.map((f) => ({
              key: f.labelKey,
              label: f.label,
              type: f.type as any,
              description: f.description ?? undefined,
              placeholder: f.placeholder ?? undefined,
              options: f.options ? (f.options as string[]) : undefined,
              isRequired: f.isRequired,
              visibilityRules: (f.visibilityRules as any) ?? undefined,
              visibilityLogicOperator: (f.visibilityLogicOperator as any) ?? "AND",
            })),
          },
          instruction: input.instruction,
          requestId: input.requestId || crypto.randomUUID(),
        });

        // Record usage in ledger
        await aiUsageService.recordUsage({
          userId: ctx.user.id,
          formId: input.formId,
          actionType: "EDIT_FORM",
          provider: result.response.provider,
          model: result.response.model,
          inputTokens: result.response.usage.inputTokens,
          outputTokens: result.response.usage.outputTokens,
          totalTokens: result.response.usage.totalTokens,
          estimatedCostUsd: result.response.estimatedCost.totalCostUsd,
          latencyMs: result.response.latencyMs,
          status: "SUCCESS",
          fallbackUsed: result.fallbackUsed,
        });

        return {
          diff: result.diff,
          usage: {
            provider: result.response.provider,
            model: result.response.model,
            inputTokens: result.response.usage.inputTokens,
            outputTokens: result.response.usage.outputTokens,
            totalTokens: result.response.usage.totalTokens,
          },
          latencyMs: result.response.latencyMs,
          fallbackUsed: result.fallbackUsed,
          estimatedCostUsd: result.response.estimatedCost.totalCostUsd,
        };
      } catch (err: unknown) {
        logger.error("AI form editing failed", {
          userId: ctx.user.id,
          formId: input.formId,
        });

        if (err instanceof AIPromptInjectionError) {
          throw new TRPCError({
            code: "BAD_REQUEST",
            message: "Input flagged by safety checks",
          });
        }

        if (err instanceof AIValidationError) {
          throw new TRPCError({
            code: "BAD_REQUEST",
            message: "Edit suggestion validation failed",
          });
        }

        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to process form edit with AI",
        });
      }
    }),

  applyEdit: authenticatedProcedure
    .meta({
      openapi: {
        method: "POST",
        path: getPath("/applyEdit"),
        tags: TAGS,
        protect: true,
      },
    })
    .input(applyEditInputModel)
    .output(applyEditOutputModel)
    .mutation(async ({ input, ctx }) => {
      try {
        const result = await aiUsageService.applyFormDiff({
          formId: input.formId,
          userId: ctx.user.id,
          diff: input.diff,
        });

        return {
          success: result.success,
          snapshotId: result.snapshotId,
        };
      } catch {
        throw new TRPCError({
          code: "BAD_REQUEST",
          message: "Failed to apply AI edits to form",
        });
      }
    }),

  undoEdit: authenticatedProcedure
    .meta({
      openapi: {
        method: "POST",
        path: getPath("/undoEdit"),
        tags: TAGS,
        protect: true,
      },
    })
    .input(undoEditInputModel)
    .output(undoEditOutputModel)
    .mutation(async ({ input, ctx }) => {
      try {
        const result = await aiUsageService.restoreLastSnapshot({
          formId: input.formId,
          userId: ctx.user.id,
        });

        return { success: result.success };
      } catch {
        throw new TRPCError({
          code: "BAD_REQUEST",
          message: "Failed to restore previous form snapshot",
        });
      }
    }),

  analyzeSubmission: authenticatedProcedure
    .meta({
      openapi: {
        method: "POST",
        path: getPath("/analyzeSubmission"),
        tags: TAGS,
        protect: true,
      },
    })
    .input(analyzeSubmissionInputModel)
    .output(analyzeSubmissionOutputModel)
    .mutation(async ({ input, ctx }) => {
      try {
        const result = await submissionIntelligenceService.analyzeSubmission({
          submissionId: input.submissionId,
          userId: ctx.user.id,
        });
        if (!result || !result.insight) {
          throw new Error("No insight returned from service");
        }
        return {
          insight: {
            ...result.insight,
            sentiment: result.insight.sentiment,
            summary: result.insight.summary,
            isSpam: result.insight.isSpam ?? false,
            sentimentScore: result.insight.sentimentScore ? Number(result.insight.sentimentScore) : null,
            keyTags: (result.insight.keyTags as string[]) || [],
            leadScore: result.insight.leadScore ?? null,
            spamReason: result.insight.spamReason ?? null,
          },
          cached: result.cached,
        };
      } catch {
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to analyze submission",
        });
      }
    }),

  getSubmissionInsight: authenticatedProcedure
    .meta({
      openapi: {
        method: "GET",
        path: getPath("/getSubmissionInsight"),
        tags: TAGS,
        protect: true,
      },
    })
    .input(getSubmissionInsightInputModel)
    .output(getSubmissionInsightOutputModel)
    .query(async ({ input, ctx }) => {
      try {
        const insight = await submissionIntelligenceService.getInsightForSubmission({
          submissionId: input.submissionId,
          userId: ctx.user.id,
        });
        if (!insight) return { insight: null };
        return {
          insight: {
            ...insight,
            sentimentScore: insight.sentimentScore ? Number(insight.sentimentScore) : null,
            keyTags: (insight.keyTags as string[]) || [],
            leadScore: insight.leadScore ?? null,
            spamReason: insight.spamReason ?? null,
          },
        };
      } catch {
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to get submission insight",
        });
      }
    }),

  batchAnalyze: authenticatedProcedure
    .meta({
      openapi: {
        method: "POST",
        path: getPath("/batchAnalyze"),
        tags: TAGS,
        protect: true,
      },
    })
    .input(batchAnalyzeInputModel)
    .output(batchAnalyzeOutputModel)
    .mutation(async ({ input, ctx }) => {
      try {
        const result = await enqueueSubmissionJob(input.formId, ctx.user.id, "batch");
        return result;
      } catch {
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to batch analyze submissions",
        });
      }
    }),

  getFormDigest: authenticatedProcedure
    .meta({
      openapi: {
        method: "GET",
        path: getPath("/getFormDigest"),
        tags: TAGS,
        protect: true,
      },
    })
    .input(getFormDigestInputModel)
    .output(getFormDigestOutputModel)
    .query(async ({ input, ctx }) => {
      try {
        const result = await submissionIntelligenceService.getFormDigest({
          formId: input.formId,
          userId: ctx.user.id,
        });
        return result;
      } catch {
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to get form digest",
        });
      }
    }),

  generateFormDigest: authenticatedProcedure
    .meta({
      openapi: {
        method: "POST",
        path: getPath("/generateFormDigest"),
        tags: TAGS,
        protect: true,
      },
    })
    .input(generateFormDigestInputModel)
    .output(batchAnalyzeOutputModel)
    .mutation(async ({ input, ctx }) => {
      try {
        const result = await enqueueSubmissionJob(input.formId, ctx.user.id, "digest");
        return result;
      } catch {
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to generate form digest",
        });
      }
    }),

  submissionJob: authenticatedProcedure
    .input(z.object({formId:z.uuid(),kind:z.enum(["batch","digest"])}))
    .query(({input,ctx}) => getSubmissionJob(input.formId,ctx.user.id,input.kind)),

  chatWithSubmissions: authenticatedProcedure
    .meta({
      openapi: {
        method: "POST",
        path: getPath("/chatWithSubmissions"),
        tags: TAGS,
        protect: true,
      },
    })
    .input(chatWithSubmissionsInputModel)
    .output(chatWithSubmissionsOutputModel)
    .mutation(async ({ input, ctx }) => {
      try {
        const result = await submissionIntelligenceService.querySubmissions({
          formId: input.formId,
          question: input.question,
          userId: ctx.user.id,
        });
        return {
          answer: result.answer,
          citedSubmissionIds: result.citedSubmissionIds,
          highlights: result.highlights,
        };
      } catch {
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to chat with submissions",
        });
      }
    }),
});
