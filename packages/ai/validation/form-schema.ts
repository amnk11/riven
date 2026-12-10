import { z } from "zod";

const rawFieldTypes = [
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
] as const;

export const aiFieldTypeEnum = z.preprocess((val) => {
  if (typeof val !== "string") return val;
  const upper = val.toUpperCase().trim();
  if (upper === "DROPDOWN" || upper === "SELECT" || upper === "RADIO") return "SINGLE_SELECT";
  if (upper === "CHECKBOXES" || upper === "TAGS") return "MULTI_SELECT";
  if (upper === "FILE" || upper === "IMAGE" || upper === "ATTACHMENT" || upper === "UPLOAD") return "FILE_UPLOAD";
  if (upper === "BOOLEAN" || upper === "SWITCH") return "YES_NO";
  if (upper === "TEXTAREA" || upper === "PARAGRAPH") return "LONG_TEXT";
  if (upper === "STRING" || upper === "INPUT") return "SHORT_TEXT";
  if (upper === "STARS" || upper === "SCALE") return "RATING";
  return upper;
}, z.enum(rawFieldTypes));

export const visibilityRuleSchema = z.object({
  id: z.string().optional().nullable(),
  sourceFieldKey: z.string().optional().nullable(),
  sourceFieldId: z.string().optional().nullable(),
  operator: z.preprocess((val) => {
    if (typeof val !== "string") return "EQUALS";
    const up = val.toUpperCase().trim();
    if (up === "EQUAL" || up === "IS" || up === "EQUALS" || up === "==" || up === "===") return "EQUALS";
    if (up === "NOT_EQUAL" || up === "IS_NOT" || up === "NOT_EQUALS" || up === "!=" || up === "!==") return "NOT_EQUALS";
    if (up === "CONTAIN" || up === "CONTAINS" || up === "INCLUDES") return "CONTAINS";
    if (up === "NOT_CONTAIN" || up === "NOT_CONTAINS" || up === "EXCLUDES") return "NOT_CONTAINS";
    if (up === "GREATER" || up === "GT" || up === "GREATER_THAN" || up === ">") return "GREATER_THAN";
    if (up === "LESS" || up === "LT" || up === "LESS_THAN" || up === "<") return "LESS_THAN";
    if (up === "EMPTY" || up === "IS_EMPTY") return "IS_EMPTY";
    if (up === "NOT_EMPTY" || up === "IS_NOT_EMPTY" || up === "FILLED") return "IS_NOT_EMPTY";
    return up;
  }, z.enum(["EQUALS", "NOT_EQUALS", "CONTAINS", "NOT_CONTAINS", "GREATER_THAN", "LESS_THAN", "IS_EMPTY", "IS_NOT_EMPTY"]).default("EQUALS")),
  value: z.preprocess((val) => (val !== undefined && val !== null ? String(val) : ""), z.string().max(300).optional().nullable()),
});

export const generatedFormFieldSchema = z.object({
  key: z.string().optional().nullable(),
  label: z.string().min(1).max(100),
  type: aiFieldTypeEnum,
  description: z.string().max(300).optional().nullable(),
  placeholder: z.string().max(300).optional().nullable(),
  options: z.array(z.string().max(100)).max(50).optional().nullable(),
  isRequired: z.boolean().optional().nullable().default(false),
  visibilityRules: z.array(visibilityRuleSchema).optional().nullable(),
  visibilityLogicOperator: z.enum(["AND", "OR"]).optional().nullable().default("AND"),
});

export const generatedFormThemeSchema = z.object({
  templateId: z.string().optional(),
  primaryColor: z.string().optional(),
  backgroundColor: z.string().optional(),
  textColor: z.string().optional(),
  borderRadius: z.string().optional(),
  font: z.string().optional(),
});

export const generatedFormSchema = z.object({
  title: z.string().min(1).max(55),
  description: z.string().max(300).optional().nullable(),
  presentationMode: z.enum(["classic", "conversational"]).default("classic"),
  theme: generatedFormThemeSchema.optional().nullable(),
  fields: z
    .array(generatedFormFieldSchema)
    .min(1, "Generated form must have at least 1 field")
    .max(50, "Generated form cannot exceed 50 fields"),
});

export const formEditActionEnum = z.preprocess((val) => {
  if (typeof val !== "string") return val;
  return val.toUpperCase().trim();
}, z.enum([
  "ADD_FIELD",
  "REMOVE_FIELD",
  "MODIFY_FIELD",
  "UPDATE_SETTINGS",
]));

export const presentationModeEnum = z.preprocess((val) => {
  if (typeof val !== "string" || !val || val === "null" || val === "undefined") return undefined;
  const lower = val.toLowerCase().trim();
  if (lower === "conversational" || lower === "conversation") return "conversational";
  if (lower === "classic" || lower === "standard" || lower === "form") return "classic";
  return undefined;
}, z.enum(["classic", "conversational"]).optional().nullable());

export const formEditDiffSchema = z.object({
  summary: z.string().min(1).max(300),
  actions: z.array(formEditActionEnum).optional().nullable(),
  addedFields: z.array(generatedFormFieldSchema).optional().nullable(),
  removedFieldKeys: z.array(z.string()).optional().nullable(),
  modifiedFields: z
    .array(
      generatedFormFieldSchema.partial().extend({
        key: z.string().optional().nullable(),
        label: z.string().min(1).max(100).optional().nullable(),
        visibilityRules: z.array(visibilityRuleSchema).optional().nullable(),
        visibilityLogicOperator: z.enum(["AND", "OR"]).optional().nullable(),
      })
    )
    .optional()
    .nullable(),
  titleUpdate: z
    .preprocess((val) => (val === "" || val === null ? undefined : val), z.string().max(55).optional().nullable()),
  descriptionUpdate: z
    .preprocess((val) => (val === "" || val === null ? undefined : val), z.string().max(300).optional().nullable()),
  presentationModeUpdate: presentationModeEnum,
});

export type GeneratedFormFieldInput = z.infer<typeof generatedFormFieldSchema>;
export type GeneratedFormSchemaInput = z.infer<typeof generatedFormSchema>;
export type FormEditDiffInput = z.infer<typeof formEditDiffSchema>;
