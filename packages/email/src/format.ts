export function formatAnswerValue(value: unknown): string {
  if (value === null || value === undefined) {
    return "";
  }
  if (Array.isArray(value)) {
    return value.map(String).join(", ");
  }
  if (typeof value === "boolean") {
    return value ? "Yes" : "No";
  }

  if (typeof value === "string") {
    try {
      const parsed = JSON.parse(value);
      if (Array.isArray(parsed)) {
        const isFileArray = parsed.every(
          (item) => item && typeof item === "object" && "fileUrl" in item
        );
        if (isFileArray) {
          return parsed.map((item) => item.fileUrl).join(", ");
        }
      } else if (parsed && typeof parsed === "object" && "fileUrl" in parsed) {
        return (parsed as any).fileUrl;
      }
    } catch {
      // Not a valid JSON or not a file object, fall through to String(value)
    }
  }

  return String(value);
}