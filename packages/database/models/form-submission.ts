import { pgTable, uuid, timestamp, json, uniqueIndex, index } from "drizzle-orm/pg-core";
import { formsTable } from "./form";

export interface FormSubmissionValue {
  formFieldId: string;
  value: string;
}

export type FormSubmissionValuesRow = FormSubmissionValue[];

export const formSubmissionTable = pgTable(
  "form_submissions",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    formId: uuid("form_id").references(() => formsTable.id, { onDelete: "cascade" }),

    attemptId: uuid("attempt_id"),
    values: json("values").$type<FormSubmissionValuesRow>(),

    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").$onUpdate(() => new Date()),
  },
  (table) => ({
    attemptIdx: uniqueIndex("form_submissions_attempt").on(table.formId, table.attemptId),
    formIdIdx: index("form_submissions_form_id_idx").on(table.formId),
    formIdCreatedAtIdx: index("form_submissions_form_id_created_at_idx").on(table.formId, table.createdAt),
  })
);

