import { pgTable, uuid, varchar, text, integer, timestamp, jsonb, uniqueIndex } from "drizzle-orm/pg-core";
import { user } from "./auth";

export const plansTable = pgTable(
  "plans",
  {
    id: varchar("id", { length: 50 }).primaryKey(),
    name: varchar("name", { length: 100 }).notNull(),
    description: text("description"),
    aiMonthlyGenerations: integer("ai_monthly_generations").default(20).notNull(),
    aiMonthlyEdits: integer("ai_monthly_edits").default(30).notNull(),
    aiMonthlyAnalyses: integer("ai_monthly_analyses").default(50).notNull(),
    features: jsonb("features"),
    createdAt: timestamp("created_at").defaultNow(),
  }
);

export const userPlansTable = pgTable(
  "user_plans",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: text("user_id").notNull().references(() => user.id, { onDelete: "cascade" }),
    planId: varchar("plan_id", { length: 50 }).notNull().references(() => plansTable.id).default("free"),
    generationsUsedThisPeriod: integer("generations_used_this_period").default(0).notNull(),
    editsUsedThisPeriod: integer("edits_used_this_period").default(0).notNull(),
    analysesUsedThisPeriod: integer("analyses_used_this_period").default(0).notNull(),
    currentPeriodStart: timestamp("current_period_start").defaultNow().notNull(),
    currentPeriodEnd: timestamp("current_period_end").notNull(),
    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").$onUpdate(() => new Date()),
  },
  (table) => ({
    userPlansUserIdIdx: uniqueIndex("user_plans_user_id_idx").on(table.userId),
  })
);
