import { z } from "zod";

const fieldTypeEnum = z.enum([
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

const logicRuleSchema = z.object({
  condition: z.string().max(50),
  value: z.string().max(300),
  targetFieldId: z.string().max(100),
});

const visibilityRuleSchema = z.object({
  id: z.string().optional(),
  sourceFieldId: z.string().max(100),
  operator: z.string().max(50),
  value: z.string().max(300).optional().nullable(),
});

const visibilityLogicOperatorSchema = z.enum(["AND", "OR"]);

export const createFieldInput = z.object({
  label: z.string().min(1).max(100).describe("Display label for the field"),
  type: fieldTypeEnum.describe("Type of the field"),
  formId: z.string().uuid().describe("UUID of the form this field belongs to"),
  userId: z.string().describe("UUID of requesting user"),
  description: z.string().max(300).optional().describe("Helper text shown below the field"),
  placeholder: z.string().max(300).optional().describe("Placeholder text for the field"),
  options: z.array(z.string().max(100)).max(50).optional().describe("Options list for single or multi select fields"),
  logicRules: z.array(logicRuleSchema).max(20).optional().nullable().describe("Branching logic rules"),
  visibilityRules: z.array(visibilityRuleSchema).max(20).optional().nullable().describe("Visibility rules"),
  visibilityLogicOperator: visibilityLogicOperatorSchema.optional().nullable().describe("Visibility logic operator (AND/OR)"),
  isRequired: z.boolean().optional().default(false).describe("Whether the field is required"),
});

export type CreateFieldInputType = z.infer<typeof createFieldInput>;

export const updateFieldInput = z.object({
  fieldId: z.string().uuid().describe("UUID of the field to update"),
  userId: z.string().describe("UUID of requesting user"),
  label: z.string().min(1).max(100).optional().describe("Updated display label"),
  type: fieldTypeEnum.optional().describe("Updated field type"),
  description: z.string().max(300).optional().nullable().describe("Updated helper text"),
  placeholder: z.string().max(300).optional().nullable().describe("Updated placeholder text"),
  options: z.array(z.string().max(100)).max(50).optional().nullable().describe("Updated options list"),
  logicRules: z.array(logicRuleSchema).max(20).optional().nullable().describe("Updated branching logic rules"),
  visibilityRules: z.array(visibilityRuleSchema).max(20).optional().nullable().describe("Updated visibility rules"),
  visibilityLogicOperator: visibilityLogicOperatorSchema.optional().nullable().describe("Updated visibility logic operator (AND/OR)"),
  isRequired: z.boolean().optional().describe("Updated required flag"),
  index: z.string().optional().describe("Updated fractional index"),
});

export type UpdateFieldInputType = z.infer<typeof updateFieldInput>;

export const reorderFieldsInput = z.object({
  formId: z.string().uuid().describe("UUID of the form"),
  userId: z.string().describe("UUID of requesting user"),
  fieldId: z.string().uuid().describe("UUID of the moved field"),
  newIndex: z.string().describe("New calculated fractional index"),
  orderedFieldIds: z.array(z.string().uuid()).optional().describe("Ordered array of field IDs for fallback full re-indexing"),
});

export type ReorderFieldsInputType = z.infer<typeof reorderFieldsInput>;

export const getFieldsInput = z.object({
  formId: z.string().uuid().describe("UUID of the form to fetch fields for"),
  userId: z.string().describe("UUID of requesting user"),
});

export type GetFieldsInputType = z.infer<typeof getFieldsInput>;

export const deleteFieldInput = z.object({
  fieldId: z.string().uuid().describe("UUID of the field to delete"),
  userId: z.string().describe("UUID of requesting user"),
});

export type DeleteFieldInputType = z.infer<typeof deleteFieldInput>;
