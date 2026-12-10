import { pgTable, uuid, varchar, text, numeric, integer, boolean, timestamp, json, index, unique } from "drizzle-orm/pg-core";
import { formSubmissionTable } from "./form-submission";
import { formsTable } from "./form";

export const formSubmissionInsightsTable = pgTable(
  "form_submission_insights",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    submissionId: uuid("submission_id").notNull().references(() => formSubmissionTable.id, { onDelete: "cascade" }),
    formId: uuid("form_id").notNull().references(() => formsTable.id, { onDelete: "cascade" }),
    sentiment: varchar("sentiment", { length: 20 }).notNull(),
    sentimentScore: numeric("sentiment_score", { precision: 3, scale: 2 }),
    summary: text("summary").notNull(),
    keyTags: json("key_tags").$type<string[]>(),
    leadScore: integer("lead_score"),
    isSpam: boolean("is_spam").default(false).notNull(),
    spamReason: text("spam_reason"),
    createdAt: timestamp("created_at").defaultNow(),
  },
  (table) => ({
    submissionIdUnique: unique("submission_id_unique").on(table.submissionId),
    formIdIdx: index("form_submission_insights_form_id_idx").on(table.formId),
  })
);

export const formInsightsDigestTable = pgTable(
  "form_insights_digest",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    formId: uuid("form_id").notNull().references(() => formsTable.id, { onDelete: "cascade" }),
    totalAnalyzed: integer("total_analyzed").default(0).notNull(),
    overallSentiment: varchar("overall_sentiment", { length: 20 }).notNull(),
    positivePercent: numeric("positive_percent", { precision: 5, scale: 2 }).default("0"),
    neutralPercent: numeric("neutral_percent", { precision: 5, scale: 2 }).default("0"),
    negativePercent: numeric("negative_percent", { precision: 5, scale: 2 }).default("0"),
    executiveSummary: text("executive_summary").notNull(),
    keyThemes: json("key_themes").$type<{ theme: string; count: number; sentiment: string }[]>(),
    topRequests: json("top_requests").$type<string[]>(),
    painPoints: json("pain_points").$type<string[]>(),
    recommendedActions: json("recommended_actions").$type<string[]>(),
    generatedAt: timestamp("generated_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").$onUpdate(() => new Date()),
  },
  (table) => ({
    formIdUnique: unique("form_insights_digest_form_id_unique").on(table.formId),
  })
);
