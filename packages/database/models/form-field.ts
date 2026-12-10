import {
  pgTable,
  uuid,
  varchar,
  timestamp,
  boolean,
  text,
  numeric,
  json,
  pgEnum,
  unique,
  index,
} from "drizzle-orm/pg-core";
import { formsTable } from "./form";

export const fieldTypeEnum = pgEnum("field_type_enum", [
  "SHORT_TEXT",
  "LONG_TEXT",
  "EMAIL",
  "NUMBER",
  "PHONE",
  "URL",
  "SINGLE_SELECT",
  "MULTI_SELECT",
  "CHECKBOX",
  "RATING",
  "DATE",
  "TIME",
  "FILE_UPLOAD",
  "TEXT",
  "YES_NO",
  "PASSWORD",
]);

export const formFieldTable = pgTable(
  "form_fields",
  {
    id: uuid("id").primaryKey().defaultRandom(),

    label: varchar("label", { length: 100 }).notNull(),
    labelKey: varchar("label_key", { length: 100 }).notNull(),

    description: text("description"),

    placeholder: text("placeholder"),

    options: json("options").$type<string[]>(),

    logicRules: json("logic_rules").$type<{ condition: string; value: string; targetFieldId: string }[]>(),

    visibilityRules: json("visibility_rules").$type<{ id?: string; sourceFieldId: string; operator: string; value?: string }[]>(),

    visibilityLogicOperator: varchar("visibility_logic_operator", { length: 10 }).$type<"AND" | "OR">().default("AND"),

    isRequired: boolean("is_required").default(false).notNull(),

    index: numeric("index", { scale: 2 }).notNull(),

    formId: uuid("form_id").references(() => formsTable.id, { onDelete: "cascade" }),

    type: fieldTypeEnum("type").notNull(),

    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").$onUpdate(() => new Date()),
  },
  (table) => {
    return {
      uniqueFormIdAndIndex: unique("form_fields_form_id_index_unique").on(
        table.formId,
        table.index,
      ),
    };
  },
);


