import { isImageKitDeliveryUrl } from "@repo/services/storage/delivery-url";
export interface SubmissionValueItem {
  id?: string;
  fieldId?: string;
  formFieldId?: string;
  value?: unknown;
  label?: string;
  question?: string;
  labelKey?: string;
  type?: string;
}

export interface FieldDefinitionItem {
  id: string;
  label: string;
  labelKey?: string;
  type?: string;
}

const NON_PERSON_KEYWORDS = [
  "company",
  "organization",
  "org ",
  "business",
  "brand",
  "project",
  "event",
  "domain",
  "file",
  "team",
  "group",
  "product",
  "school",
  "college",
  "institute",
  "website",
  "app ",
  "account",
];

function isNonPersonField(text: string): boolean {
  const lower = text.toLowerCase();
  return NON_PERSON_KEYWORDS.some((kw) => lower.includes(kw));
}

function isFirstNameField(label: string, labelKey?: string): boolean {
  const t = `${label} ${labelKey || ""}`.toLowerCase();
  if (isNonPersonField(t)) return false;
  return t.includes("first name") || t.includes("first_name") || t.includes("given name") || t.includes("pehle naam");
}

function isLastNameField(label: string, labelKey?: string): boolean {
  const t = `${label} ${labelKey || ""}`.toLowerCase();
  if (isNonPersonField(t)) return false;
  return t.includes("last name") || t.includes("last_name") || t.includes("surname") || t.includes("family name");
}

function isPersonNameField(label: string, labelKey?: string): boolean {
  const t = `${label} ${labelKey || ""}`.toLowerCase();
  if (isNonPersonField(t)) return false;

  if (
    t.includes("full name") ||
    t.includes("full_name") ||
    t.includes("your name") ||
    t.includes("respondent name") ||
    t.includes("applicant name") ||
    t.includes("candidate name") ||
    t.includes("student name") ||
    t.includes("customer name") ||
    t.includes("client name") ||
    t.includes("user name") ||
    t.includes("author") ||
    t.includes("respondent") ||
    t.includes("naam") ||
    t.includes("who are you") ||
    t.includes("who is submitting") ||
    /\bname\b/i.test(label) ||
    (labelKey && /\bname\b/i.test(labelKey))
  ) {
    return true;
  }

  return false;
}

function isEmailField(label: string, labelKey?: string, type?: string): boolean {
  const t = `${label} ${labelKey || ""}`.toLowerCase();
  return type === "EMAIL" || t.includes("email") || t.includes("e-mail") || t.includes("mail");
}

function isPhoneField(label: string, labelKey?: string, type?: string): boolean {
  const t = `${label} ${labelKey || ""}`.toLowerCase();
  return type === "PHONE" || t.includes("phone") || t.includes("mobile") || t.includes("contact number") || t.includes("whatsapp");
}

function isValidNameValue(val: string): boolean {
  if (!val) return false;
  const trimmed = val.trim();
  if (trimmed.length < 2 || trimmed.length > 80) return false;

  // Ignore JSON arrays or objects
  if ((trimmed.startsWith("{") && trimmed.endsWith("}")) || (trimmed.startsWith("[") && trimmed.endsWith("]"))) {
    return false;
  }

  // Ignore booleans / placeholders
  const lower = trimmed.toLowerCase();
  if (["yes", "no", "true", "false", "null", "undefined", "n/a", "none"].includes(lower)) {
    return false;
  }

  // Ignore email addresses
  if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
    return false;
  }

  // Ignore URLs
  if (/^https?:\/\//i.test(trimmed)) {
    return false;
  }

  // Ignore pure numeric values
  if (/^\d+$/.test(trimmed)) {
    return false;
  }

  return true;
}

/**
 * Extracts a human-friendly respondent display name from submitted form answers.
 * Always prioritizes the actual person's name over email, phone, or generic placeholders.
 */
export function extractRespondentName(
  fields?: FieldDefinitionItem[] | null,
  values?: SubmissionValueItem[] | null
): string {
  if (!values || values.length === 0) {
    return "Anonymous";
  }

  // Build field lookup map
  const fieldMap = new Map<string, FieldDefinitionItem>();
  if (fields && fields.length > 0) {
    fields.forEach((f) => fieldMap.set(f.id, f));
  }

  let firstName = "";
  let lastName = "";
  let explicitPersonName = "";
  let fallbackShortTextName = "";
  let foundEmail = "";
  let foundPhone = "";

  for (const item of values) {
    if (!item.value || typeof item.value !== "string" || item.value.trim().length === 0) continue;

    const val = item.value.trim();
    const fDef = item.formFieldId ? fieldMap.get(item.formFieldId) : undefined;

    const label = fDef?.label || item.label || "";
    const labelKey = fDef?.labelKey || item.labelKey || "";
    const type = fDef?.type || item.type || "";

    // 1. Check for First Name field
    if (isFirstNameField(label, labelKey)) {
      if (isValidNameValue(val)) {
        firstName = val;
      }
      continue;
    }

    // 2. Check for Last Name field
    if (isLastNameField(label, labelKey)) {
      if (isValidNameValue(val)) {
        lastName = val;
      }
      continue;
    }

    // 3. Check for Full / Person Name field
    if (isPersonNameField(label, labelKey)) {
      if (isValidNameValue(val) && !explicitPersonName) {
        explicitPersonName = val;
      }
      continue;
    }

    // 4. Check for Email field
    if (isEmailField(label, labelKey, type) || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val)) {
      if (!foundEmail && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val)) {
        foundEmail = val;
      }
      continue;
    }

    // 5. Check for Phone field
    if (isPhoneField(label, labelKey, type)) {
      if (!foundPhone) {
        foundPhone = val;
      }
      continue;
    }

    // 6. Generic short text value that could be a candidate name (if no explicit name field existed)
    if ((type === "SHORT_TEXT" || type === "TEXT" || !type) && isValidNameValue(val)) {
      // Only treat as candidate if it looks like a person's name (letters, marks, and spaces)
      if (/^[\p{L}\p{M}\s.'-]+$/u.test(val) && !fallbackShortTextName) {
        fallbackShortTextName = val;
      }
    }
  }

  // Combine First Name + Last Name if available
  if (firstName && lastName) {
    return `${firstName} ${lastName}`;
  }
  if (firstName) {
    return firstName;
  }
  if (explicitPersonName) {
    return explicitPersonName;
  }
  if (lastName) {
    return lastName;
  }
  if (fallbackShortTextName) {
    return fallbackShortTextName;
  }
  if (foundEmail) {
    return foundEmail;
  }
  if (foundPhone) {
    return foundPhone;
  }

  return "Anonymous";
}

export interface FileAttachmentItem {
  fileId?: string;
  fileName: string;
  fileUrl: string;
  mimeType?: string;
  fileSize?: number;
}

export function formatBytes(bytes?: number, decimals = 1): string {
  if (!bytes || bytes === 0) return "0 B";
  const k = 1024;
  const dm = decimals < 0 ? 0 : decimals;
  const sizes = ["B", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(dm))} ${sizes[i]}`;
}

/**
 * Safely parses any submitted value to check if it contains uploaded file metadata.
 */
export function parseFileAttachments(val?: string | null): FileAttachmentItem[] {
  if (!val || typeof val !== "string") return [];
  const trimmed = val.trim();
  if (!trimmed) return [];

  const isTrustedAttachmentUrl = (value: unknown): value is string =>
    typeof value === "string" && isImageKitDeliveryUrl(value);
  // 1. JSON Array or Object check
  if ((trimmed.startsWith("{") && trimmed.endsWith("}")) || (trimmed.startsWith("[") && trimmed.endsWith("]"))) {
    try {
      const parsed = JSON.parse(trimmed);
      if (Array.isArray(parsed)) {
        const results: FileAttachmentItem[] = [];
        for (const item of parsed) {
          if (isTrustedAttachmentUrl(item)) {
            const cleanUrl = item.trim();
            const segments = cleanUrl.split("/");
            const rawFileName = segments[segments.length - 1]?.split("?")[0] || "Attachment";
            results.push({
              fileName: decodeURIComponent(rawFileName),
              fileUrl: cleanUrl,
            });
          } else if (item && typeof item === "object" && isTrustedAttachmentUrl(item.fileUrl || item.url)) {
            results.push({
              fileId: item.fileId || item.id,
              fileName: item.fileName || item.name || "Attachment",
              fileUrl: item.fileUrl || item.url,
              mimeType: item.mimeType || item.type,
              fileSize: item.fileSize || item.size,
            });
          }
        }
        if (results.length > 0) return results;
      } else if (parsed && typeof parsed === "object" && isTrustedAttachmentUrl(parsed.fileUrl || parsed.url)) {
        return [
          {
            fileId: parsed.fileId || parsed.id,
            fileName: parsed.fileName || parsed.name || "Attachment",
            fileUrl: parsed.fileUrl || parsed.url,
            mimeType: parsed.mimeType || parsed.type,
            fileSize: parsed.fileSize || parsed.size,
          },
        ];
      }
    } catch {
      // Ignore JSON parse errors for non-JSON strings
    }
  }

  // 2. Direct HTTP/HTTPS URL check
  if (isTrustedAttachmentUrl(trimmed)) {
    const segments = trimmed.split("/");
    const rawFileName = segments[segments.length - 1]?.split("?")[0] || "Attachment";
    const decodedName = decodeURIComponent(rawFileName);
    return [
      {
        fileName: decodedName,
        fileUrl: trimmed,
      },
    ];
  }

  return [];
}
