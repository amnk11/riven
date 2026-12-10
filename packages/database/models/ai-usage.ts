import { pgTable, uuid, varchar, integer, timestamp, numeric, boolean, jsonb, text, index } from "drizzle-orm/pg-core";
import { user } from "./auth";
import { formsTable } from "./form";

export const aiUsageLedgerTable = pgTable(
  "ai_usage_ledger",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: text("user_id").notNull().references(() => user.id, { onDelete: "cascade" }),
    formId: uuid("form_id").references(() => formsTable.id, { onDelete: "set null" }),
    actionType: varchar("action_type", { length: 50 }).notNull(),
    provider: varchar("provider", { length: 50 }).notNull(),
    model: varchar("model", { length: 100 }).notNull(),
    inputTokens: integer("input_tokens").notNull().default(0),
    outputTokens: integer("output_tokens").notNull().default(0),
    totalTokens: integer("total_tokens").notNull().default(0),
    estimatedCostUsd: numeric("estimated_cost_usd", { precision: 10, scale: 6 }).notNull().default("0.000000"),
    latencyMs: integer("latency_ms").notNull().default(0),
    status: varchar("status", { length: 30 }).notNull().default("SUCCESS"),
    fallbackUsed: boolean("fallback_used").default(false).notNull(),
    meta: jsonb("meta"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => ({
    aiUsageLedgerUserIdIdx: index("ai_usage_ledger_user_id_idx").on(table.userId),
    aiUsageLedgerFormIdIdx: index("ai_usage_ledger_form_id_idx").on(table.formId),
    aiUsageLedgerCreatedAtIdx: index("ai_usage_ledger_created_at_idx").on(table.createdAt),
  })
);

export const formSnapshotsTable = pgTable(
  "form_snapshots",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    formId: uuid("form_id").notNull().references(() => formsTable.id, { onDelete: "cascade" }),
    userId: text("user_id").notNull().references(() => user.id, { onDelete: "cascade" }),
    snapshotData: jsonb("snapshot_data").notNull(),
    triggerAction: varchar("trigger_action", { length: 100 }).notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => ({
    formSnapshotsFormIdIdx: index("form_snapshots_form_id_idx").on(table.formId),
    formSnapshotsUserIdIdx: index("form_snapshots_user_id_idx").on(table.userId),
  })
);
