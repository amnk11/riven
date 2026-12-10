import { pgTable, uuid, varchar, timestamp, boolean, text, jsonb, index } from "drizzle-orm/pg-core";
import { user } from "./auth";

export const formsTable = pgTable(
  "forms",
  {
    id: uuid("id").primaryKey().defaultRandom(),

    title: varchar("title", { length: 55 }).notNull(),
    description: varchar("description", { length: 300 }),

    isPublished: boolean("is_published").default(false).notNull(),
    presentationMode: varchar("presentation_mode", { length: 30 }).default("classic").notNull(),
    theme: jsonb("theme"),
    visualFlow: jsonb("visual_flow"),

    createdBy: text("created_by").references(() => user.id, { onDelete: "cascade" }),

    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").$onUpdate(() => new Date()),
  },
  (table) => ({
    createdByIdx: index("forms_created_by_idx").on(table.createdBy),
  })
);


