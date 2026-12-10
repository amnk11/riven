import { z } from "zod";

const sentimentEnum = z.preprocess(
  (val) => typeof val === "string" ? val.toUpperCase().trim() : "NEUTRAL",
  z.enum(["POSITIVE", "NEUTRAL", "NEGATIVE"]).default("NEUTRAL")
);

export const submissionAnalysisSchema = z.object({
  submissionIndex: z.number().optional().nullable(),
  sentiment: sentimentEnum,
  sentimentScore: z.number().min(0).max(1).default(0.5),
  summary: z.string().min(1).max(500),
  keyTags: z.array(z.string().max(50)).max(10).default([]),
  leadScore: z.number().int().min(0).max(100).default(50),
  isSpam: z.boolean().default(false),
  spamReason: z.string().max(300).optional().nullable(),
});

export const batchSubmissionAnalysisSchema = z.object({
  results: z.array(submissionAnalysisSchema),
});

export const formDigestSchema = z.object({
  overallSentiment: z.preprocess(
    (val) => typeof val === "string" ? val.toUpperCase().trim() : "MIXED",
    z.enum(["POSITIVE", "NEUTRAL", "NEGATIVE", "MIXED"]).default("MIXED")
  ),
  executiveSummary: z.string().min(1).max(2000),
  keyThemes: z.array(z.object({
    theme: z.string().max(100),
    count: z.number().int().min(0).default(1),
    sentiment: sentimentEnum,
  })).max(20).default([]),
  topRequests: z.array(z.string().max(200)).max(10).default([]),
  painPoints: z.array(z.string().max(200)).max(10).default([]),
  recommendedActions: z.array(z.string().max(300)).max(10).default([]),
});

export const submissionQueryAnswerSchema = z.object({
  answer: z.string().min(1).max(3000),
  citedSubmissionIds: z.array(z.string()).max(20).default([]),
  highlights: z.array(z.string().max(300)).max(10).default([]),
});

export type SubmissionAnalysisOutput = z.infer<typeof submissionAnalysisSchema>;
export type BatchSubmissionAnalysisOutput = z.infer<typeof batchSubmissionAnalysisSchema>;
export type FormDigestOutput = z.infer<typeof formDigestSchema>;
export type SubmissionQueryAnswerOutput = z.infer<typeof submissionQueryAnswerSchema>;
