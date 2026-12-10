export function buildFormGenerationPrompt(
  prompt: string,
  presentationMode?: "classic" | "conversational"
): string {
  const modeInstruction = presentationMode
    ? `Set "presentationMode" explicitly to "${presentationMode}".`
    : `Choose the best "presentationMode" ("classic" or "conversational") for this use case.`;

  return `Create a complete form based on the following user request:

"${prompt}"

${modeInstruction}

CONDITIONAL LOGIC & BRANCHING (visibilityRules):
- If the user asks for conditional logic, branching, or follow-up questions (e.g. "if rating is low ask why", "if option X is chosen show field Y", "branching logic"):
  - Include "visibilityRules" in the dependent field object.
  - "sourceFieldKey": The "key" or exact "label" of the trigger field.
  - "operator": One of "EQUALS", "NOT_EQUALS", "CONTAINS", "NOT_CONTAINS", "GREATER_THAN", "LESS_THAN", "IS_EMPTY", "IS_NOT_EMPTY".
  - "value": The trigger value string (e.g., "Yes", "3", "Other").
  - "visibilityLogicOperator": "AND" or "OR" (default: "AND").

Respond with a JSON object matching this exact structure:
{
  "title": "Form Title",
  "description": "Brief description of the form's purpose",
  "presentationMode": "classic" | "conversational",
  "fields": [
    {
      "key": "unique_identifier",
      "label": "Question or field label",
      "type": "SHORT_TEXT" | "LONG_TEXT" | "EMAIL" | "NUMBER" | "PHONE" | "URL" | "SINGLE_SELECT" | "MULTI_SELECT" | "CHECKBOX" | "RATING" | "DATE" | "TIME" | "FILE_UPLOAD" | "TEXT" | "YES_NO" | "PASSWORD",
      "description": "Optional helper text",
      "placeholder": "Optional placeholder text",
      "options": ["Option 1", "Option 2"],
      "isRequired": true | false,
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

IMPORTANT CONSTRAINTS:
- Each field "label" MUST be 100 characters or fewer. Keep labels short and concise.
- Each option string MUST be 100 characters or fewer.
- Ensure all field types are one of the 16 exact types listed above.
Do not wrap in markdown tags. Return only raw valid JSON.`;
}
