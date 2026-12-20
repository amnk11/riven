import type { Brief } from "./Specimen";

export type InquiryConfig = Pick<Brief, "theme" | "classic" | "branching" | "prompts" | "contactField">;
const key = "riven:pending-inquiry:v1:";
const ttl = 24 * 60 * 60 * 1000;
export function inquiryId(value: unknown): string | undefined {
  return typeof value === "string" && /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value) ? value : undefined;
}

export function saveInquiry({ theme, classic, branching, prompts, contactField }: InquiryConfig) {
  const id = crypto.randomUUID();
  sessionStorage.setItem(key + id, JSON.stringify({
    expires: Date.now() + ttl, config: { theme, classic, branching, prompts, contactField },
  }));
  return id;
}

export function readInquiry(id: string): InquiryConfig | undefined {
  try {
    const item = JSON.parse(sessionStorage.getItem(key + id) || "null");
    const c = item?.config;
    if (item?.expires > Date.now() && c && ["Landscape", "Sketch", "Neo"].includes(c.theme)
      && [c.classic, c.branching, c.contactField].every(v => typeof v === "boolean")
      && ["Identity", "Website"].every(p => typeof c.prompts?.[p] === "string"
        && c.prompts[p].trim().length > 0 && c.prompts[p].length <= 100)) {
      return { ...c, prompts: { Identity: c.prompts.Identity, Website: c.prompts.Website } };
    }
    sessionStorage.removeItem(key + id);
  } catch { /* Storage may be disabled. */ }
}

export function clearInquiry(id: string) {
  sessionStorage.removeItem(key + id);
}
