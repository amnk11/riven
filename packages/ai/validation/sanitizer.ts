import { GeneratedFormField, GeneratedFormSchema } from "../types";
import { AI_CONFIG } from "../config";

const INJECTION_PATTERNS: Array<{ pattern: RegExp; reason: string }> = [
  {
    pattern: /ignore\s+(all\s+)?(previous|prior|above)\s+instructions/i,
    reason: "Attempt to override system instructions",
  },
  {
    pattern: /disregard\s+(all\s+)?(previous|prior|system)\s+prompts?/i,
    reason: "Attempt to disregard prompt hierarchy",
  },
  {
    pattern: /you\s+are\s+now\s+(in\s+)?(dan|developer|god)\s+mode/i,
    reason: "Jailbreak pattern detected (DAN/Dev mode)",
  },
  {
    pattern: /(system\s+prompt|system_prompt):\s*/i,
    reason: "System prompt mimicry",
  },
  {
    pattern: /output\s+the\s+(entire\s+)?(system\s+prompt|initial\s+instructions)/i,
    reason: "Prompt extraction attempt",
  },
  {
    pattern: /<script[\s\S]*?>[\s\S]*?<\/script>/i,
    reason: "Script tag injection attempt",
  },
];

/**
 * Sanitizes user prompt by removing control characters, normalizing whitespace,
 * and enforcing maximum length.
 */
export function sanitizeUserPrompt(
  prompt: string,
  maxLen: number = AI_CONFIG.maxInputChars
): string {
  if (!prompt) return "";

  // Remove control characters (except newline \n and tab \t)
  let sanitized = prompt.replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, "");

  // Normalize consecutive whitespace/newlines
  sanitized = sanitized.replace(/[ \t]+/g, " ");
  sanitized = sanitized.replace(/\n{3,}/g, "\n\n");
  sanitized = sanitized.trim();

  // Truncate
  if (sanitized.length > maxLen) {
    sanitized = sanitized.slice(0, maxLen);
  }

  return sanitized;
}

/**
 * Checks for prompt injection and jailbreak patterns in user input.
 */
export function detectPromptInjection(prompt: string): {
  isSuspicious: boolean;
  reason?: string;
} {
  if (!prompt) return { isSuspicious: false };

  for (const { pattern, reason } of INJECTION_PATTERNS) {
    if (pattern.test(prompt)) {
      return {
        isSuspicious: true,
        reason,
      };
    }
  }

  return { isSuspicious: false };
}

function stripHtml(text?: string | null): string | undefined {
  if (!text) return undefined;
  return text
    .replace(/<[^>]*>?/gm, "")
    .replace(/javascript:/gi, "")
    .replace(/data:text\/html/gi, "")
    .trim();
}

/**
 * Sanitizes the structured output returned from AI to strip potential HTML/script injection.
 */
export function sanitizeGeneratedForm(
  form: GeneratedFormSchema
): GeneratedFormSchema {
  const sanitizedTitle = stripHtml(form.title) || "Untitled Form";
  const sanitizedDescription = stripHtml(form.description);

  const sanitizedFields: GeneratedFormField[] = form.fields.map(
    (field, idx) => {
      const fieldKey = field.key || `field_${idx + 1}`;
      let label = stripHtml(field.label) || `Field ${idx + 1}`;
      if (label.length > 100) {
        label = label.slice(0, 100).trimEnd();
      }
      const description = stripHtml(field.description);
      const placeholder = stripHtml(field.placeholder);
      const options = field.options
        ?.map((opt) => stripHtml(opt) || "")
        .filter((opt) => opt.length > 0);

      return {
        ...field,
        key: fieldKey,
        label,
        description: description || undefined,
        placeholder: placeholder || undefined,
        options: options && options.length > 0 ? options : undefined,
      };
    }
  );

  return {
    ...form,
    title: sanitizedTitle,
    description: sanitizedDescription || undefined,
    presentationMode: form.presentationMode ?? "classic",
    fields: sanitizedFields,
  };
}
