import { ExistingFormData } from "../types";

export function buildFormEditingPrompt(
  form: ExistingFormData,
  instruction: string
): string {
  return `You are editing an existing form. 

CURRENT FORM STRUCTURE:
${JSON.stringify(form, null, 2)}

USER'S EDIT INSTRUCTION:
"${instruction}"

Analyze the current form and the user's instruction. Determine what changes need to be made:
- Adding new fields
- Removing existing fields (specify key or label)
- Modifying field properties (changing type, updating label, required flag, options)
- Adding or modifying conditional logic rules (visibilityRules: show a field only if another field meets a condition)
- Updating form title, description, or presentationMode

CONDITIONAL LOGIC (visibilityRules) RULES:
- When the user asks for conditional logic (e.g., "show this field if another field is X", "add logic to follow up on low ratings", "if option A is selected show field B"):
  - Add visibilityRules to the dependent field in "addedFields" or "modifiedFields".
  - "sourceFieldKey": The key or exact label of the trigger field.
  - "operator": One of "EQUALS", "NOT_EQUALS", "CONTAINS", "NOT_CONTAINS", "GREATER_THAN", "LESS_THAN", "IS_EMPTY", "IS_NOT_EMPTY"
  - "value": The value that triggers visibility (e.g. "Yes", "3", "Other")
  - "visibilityLogicOperator": "AND" or "OR" (default: "AND")

Respond with a JSON object matching this structure:
{
  "summary": "Clear explanation of what was changed",
  "actions": ["ADD_FIELD", "REMOVE_FIELD", "MODIFY_FIELD", "UPDATE_SETTINGS"],
  "titleUpdate": "New title (if changed, else omit or null)",
  "descriptionUpdate": "New description (if changed, else omit or null)",
  "presentationModeUpdate": "classic" | "conversational" (if changed, else omit or null),
  "addedFields": [
    {
      "key": "new_field_key",
      "label": "Field label",
      "type": "SHORT_TEXT" | "LONG_TEXT" | "EMAIL" | "NUMBER" | "PHONE" | "URL" | "SINGLE_SELECT" | "MULTI_SELECT" | "CHECKBOX" | "RATING" | "DATE" | "TIME" | "FILE_UPLOAD" | "TEXT" | "YES_NO" | "PASSWORD",
      "description": "Helper text",
      "placeholder": "Placeholder",
      "options": ["Option 1"],
      "isRequired": true,
      "visibilityRules": [
        {
          "sourceFieldKey": "key_or_label_of_trigger_field",
          "operator": "EQUALS",
          "value": "Yes"
        }
      ],
      "visibilityLogicOperator": "AND"
    }
  ],
  "removedFieldKeys": ["key_of_field_to_remove"],
  "modifiedFields": [
    {
      "key": "existing_field_key",
      "label": "Updated label",
      "type": "EMAIL",
      "isRequired": true,
      "visibilityRules": [
        {
          "sourceFieldKey": "key_or_label_of_trigger_field",
          "operator": "EQUALS",
          "value": "Yes"
        }
      ],
      "visibilityLogicOperator": "AND"
    }
  ]
}

Only include fields in addedFields, removedFieldKeys, or modifiedFields if changes were requested.
Return only valid raw JSON.`;
}
