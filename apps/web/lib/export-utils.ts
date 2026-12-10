import { format } from "date-fns";
import { extractRespondentName, type SubmissionValueItem } from "./submission-utils";

export interface FieldInfo {
  id: string;
  label: string;
  labelKey?: string;
  type?: string;
}

export interface NormalizedSubmissionRow {
  id: string;
  respondentName: string;
  formTitle: string;
  submittedAtFormatted: string;
  submittedDateObj: Date | null;
  answers: Map<string, string>;
}

export interface NormalizedExportData {
  headers: { id: string; label: string }[];
  rows: NormalizedSubmissionRow[];
}

export interface SubmissionExportRecord {
  id?: string;
  respondentName?: string;
  formTitle?: string;
  form?: { title?: string };
  submittedDate?: Date | string | null;
  createdAt?: Date | string | null;
  fields?: FieldInfo[];
  values?: SubmissionValueItem[] | null;
}

/**
 * Extracts a clean string value from raw answer values, specifically
 * unwrapping ImageKit file upload JSON payloads into direct URLs,
 * and converting multi-select arrays into clean comma-separated strings.
 */
export function formatCellValueForExport(rawValue: unknown): string {
  if (rawValue === undefined || rawValue === null) return "";
  if (typeof rawValue === "boolean") return rawValue ? "Yes" : "No";
  if (typeof rawValue === "number") return String(rawValue);

  const str = typeof rawValue === "string" ? rawValue.trim() : String(rawValue);
  if (!str) return "";

  // Check if string is a JSON object or array (e.g. file upload with ImageKit or multi-select array)
  if ((str.startsWith("{") && str.endsWith("}")) || (str.startsWith("[") && str.endsWith("]"))) {
    try {
      const parsed = JSON.parse(str);

      // 1. Array of file objects or strings
      if (Array.isArray(parsed)) {
        // If array of objects (like ImageKit uploads)
        if (parsed.length > 0 && typeof parsed[0] === "object" && parsed[0] !== null) {
          const urls = parsed
            .map((item) => item?.fileUrl || item?.url || item?.fileName || "")
            .filter(Boolean);
          if (urls.length > 0) return urls.join(", ");
        }

        // If array of strings (multi-select / checkboxes)
        const stringItems = parsed.filter((item) => typeof item === "string" || typeof item === "number");
        if (stringItems.length > 0) {
          return stringItems.join(", ");
        }
      }

      // 2. Single object (e.g. single file upload)
      if (typeof parsed === "object" && parsed !== null) {
        if (parsed.fileUrl) return parsed.fileUrl;
        if (parsed.url) return parsed.url;
        if (parsed.fileName) return parsed.fileName;
      }
    } catch {
      // Not valid JSON, keep string as is
    }
  }

  return str;
}

/**
 * Shared data normalization pipeline used by CSV, XLSX, and JSON exporters.
 * Builds clean, human-readable question headings and extracts accurate respondent names.
 */
export function normalizeSubmissionData(
  submissionsList: SubmissionExportRecord[],
  fields?: FieldInfo[] | null,
  defaultFormTitle?: string
): NormalizedExportData {
  if (!submissionsList || submissionsList.length === 0) {
    return { headers: [], rows: [] };
  }

  // 1. Build lookup map of all questions in sequence
  const fieldMap = new Map<string, string>();

  // If explicit field definitions provided, add them in sequence first
  if (fields && fields.length > 0) {
    fields.forEach((f) => {
      if (f.id && f.label?.trim()) {
        fieldMap.set(f.id, f.label.trim());
      }
    });
  }

  // Harvest field definitions attached directly to submissions (sub.fields or sub.values)
  submissionsList.forEach((sub) => {
    // Check sub.fields
    if (Array.isArray(sub.fields)) {
      sub.fields.forEach((f: FieldInfo) => {
        if (f?.id && f.label?.trim() && !fieldMap.has(f.id)) {
          fieldMap.set(f.id, f.label.trim());
        }
      });
    }

    // Check sub.values
    (sub.values || []).forEach((v: SubmissionValueItem) => {
      const fId = v.formFieldId || v.fieldId || v.id;
      if (fId && !fieldMap.has(fId)) {
        const questionLabel = v.label?.trim() || v.question?.trim();
        if (questionLabel && questionLabel !== "Question") {
          fieldMap.set(fId, questionLabel);
        } else if (v.labelKey) {
          const keyLabel = v.labelKey
            .replace(/([A-Z])/g, " $1")
            .replace(/^./, (s: string) => s.toUpperCase())
            .trim();
          fieldMap.set(fId, keyLabel || "Question");
        } else if (v.type) {
          const typeName = v.type
            .replace(/_/g, " ")
            .toLowerCase()
            .replace(/^./, (s: string) => s.toUpperCase());
          fieldMap.set(fId, typeName || "Question");
        } else if (questionLabel) {
          fieldMap.set(fId, questionLabel);
        } else {
          fieldMap.set(fId, "Question");
        }
      }
    });
  });

  const questionHeaders = Array.from(fieldMap.entries()).map(([id, label]) => ({ id, label }));

  // 2. Build normalized rows
  const rows: NormalizedSubmissionRow[] = submissionsList.map((sub) => {
    const valueMap = new Map<string, string>();
    (sub.values || []).forEach((v: SubmissionValueItem) => {
      const fId = v.formFieldId || v.fieldId || v.id;
      if (fId) {
        const valStr = formatCellValueForExport(v.value);
        valueMap.set(fId, valStr);
      }
    });

    let submittedDateObj: Date | null = null;
    let submittedAtFormatted = "";

    if (sub.submittedDate instanceof Date && !isNaN(sub.submittedDate.getTime())) {
      submittedDateObj = sub.submittedDate;
    } else if (sub.createdAt) {
      const parsed = new Date(sub.createdAt);
      if (!isNaN(parsed.getTime())) {
        submittedDateObj = parsed;
      }
    }

    if (submittedDateObj) {
      try {
        submittedAtFormatted = format(submittedDateObj, "yyyy-MM-dd HH:mm");
      } catch {
        submittedAtFormatted = submittedDateObj.toISOString().replace("T", " ").slice(0, 16);
      }
    }

    const resolvedFormTitle =
      sub.formTitle ||
      sub.form?.title ||
      defaultFormTitle ||
      (defaultFormTitle === "all_submissions" ? "All Submissions" : "Untitled Form");

    // Extract human-friendly respondent name with prioritized person name check
    const resolvedRespondentName =
      sub.respondentName && sub.respondentName !== "Anonymous"
        ? sub.respondentName
        : extractRespondentName(sub.fields || fields, sub.values);

    return {
      id: sub.id || "",
      respondentName: resolvedRespondentName,
      formTitle: resolvedFormTitle,
      submittedAtFormatted,
      submittedDateObj,
      answers: valueMap,
    };
  });

  return {
    headers: questionHeaders,
    rows,
  };
}

/**
 * Raw CSV Export (RFC 4180 compliant with UTF-8 BOM encoding for Excel/Sheets)
 */
export function exportSubmissionsToCSV(
  submissionsList: SubmissionExportRecord[],
  baseFilename: string = "submissions",
  fields?: FieldInfo[] | null
) {
  if (!submissionsList || submissionsList.length === 0) return;

  const { headers: questionHeaders, rows: normalizedRows } = normalizeSubmissionData(
    submissionsList,
    fields,
    baseFilename
  );

  const columnTitles = [
    "Submission ID",
    "Respondent Name",
    "Form Title",
    "Submitted At",
    ...questionHeaders.map((q) => q.label),
  ];

  const escapeCSV = (val: unknown) => {
    if (val === null || val === undefined) return '""';
    const text = String(val);
    const safe = /^[\s]*[=+@-]|^[\t\r\n]/.test(text) ? "'" + text : text;
    const str = safe.replace(/"/g, '""');
    return `"${str}"`;
  };

  const csvRows = normalizedRows.map((row) => {
    const rowValues = [
      escapeCSV(row.id),
      escapeCSV(row.respondentName),
      escapeCSV(row.formTitle),
      escapeCSV(row.submittedAtFormatted),
      ...questionHeaders.map((q) => escapeCSV(row.answers.get(q.id) || "")),
    ];
    return rowValues.join(",");
  });

  // UTF-8 BOM prefix for Microsoft Excel & Google Sheets
  const csvContent = "\uFEFF" + [columnTitles.map(escapeCSV).join(","), ...csvRows].join("\r\n");
  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  const sanitizedName = baseFilename.replace(/[^a-z0-9]/gi, "_").toLowerCase();
  link.setAttribute("href", url);
  link.setAttribute("download", `${sanitizedName}_export.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

/**
 * Professional Formatted Excel (.xlsx) Export
 * Includes clean question headers, dynamic column widths, a frozen top row,
 * text wrapping, literal attachment URLs, and full Unicode support.
 */
export async function exportSubmissionsToXLSX(
  submissionsList: SubmissionExportRecord[],
  baseFilename: string = "submissions",
  fields?: FieldInfo[] | null
) {
  if (!submissionsList || submissionsList.length === 0) return;

  const { headers: questionHeaders, rows: normalizedRows } = normalizeSubmissionData(
    submissionsList,
    fields,
    baseFilename
  );

  const { default: writeExcelFile } = await import("write-excel-file/browser");
  const headers = ["Submission ID", "Respondent Name", "Form Title", "Submitted At", ...questionHeaders.map(question => question.label)];
  const values = normalizedRows.map(row => [
    row.id, row.respondentName, row.formTitle, row.submittedAtFormatted,
    ...questionHeaders.map(question => row.answers.get(question.id) ?? ""),
  ]);
  const widths = headers.map(header => Math.min(50, Math.max(18, header.length + 4)));
  const body = values.map((row, index) => row.map((value, column) => {
    for (const line of value.split(/\r?\n/)) {
      widths[column] = Math.min(50, Math.max(widths[column] ?? 18, line.length + 4));
    }
    return { value, type: String, wrap: true, color: "#0F172A", backgroundColor: index % 2 ? "#F8FAFC" : "#FFFFFF" };
  }));
  const heading = headers.map(value => ({ value, type: String, fontWeight: "bold" as const, color: "#FFFFFF", backgroundColor: "#0F172A" }));
  const name = baseFilename.replace(/[^a-z0-9]/gi, "_").toLowerCase();
  await writeExcelFile([heading, ...body], {
    sheet: "Submissions",
    stickyRowsCount: 1,
    columns: widths.map(width => ({ width })),
  }).toFile(name + "_export.xlsx");
}

/**
 * Structured JSON Export
 */
export function exportSubmissionsToJSON(
  submissionsList: SubmissionExportRecord[],
  baseFilename: string = "submissions",
  fields?: FieldInfo[] | null
) {
  if (!submissionsList || submissionsList.length === 0) return;

  const { headers: questionHeaders, rows: normalizedRows } = normalizeSubmissionData(
    submissionsList,
    fields,
    baseFilename
  );

  const exportData = normalizedRows.map((row) => ({
    id: row.id,
    formTitle: row.formTitle,
    respondentName: row.respondentName,
    submittedAt: row.submittedAtFormatted,
    answers: questionHeaders.map((q) => ({
      fieldId: q.id,
      question: q.label,
      value: row.answers.get(q.id) || "",
    })),
  }));

  const jsonContent = JSON.stringify(exportData, null, 2);
  const blob = new Blob([jsonContent], { type: "application/json;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  const sanitizedName = baseFilename.replace(/[^a-z0-9]/gi, "_").toLowerCase();
  link.setAttribute("href", url);
  link.setAttribute("download", `${sanitizedName}_export.json`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
