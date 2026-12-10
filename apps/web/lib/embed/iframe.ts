import { env } from "~/env";

export interface GenerateIframeOptions {
  formId: string;
  width?: string;
  height?: number | string;
  baseUrl?: string;
  title?: string;
}

/**
 * Returns the base application URL prioritizing NEXT_PUBLIC_APP_URL_R,
 * falling back to NEXT_PUBLIC_APP_URL or current origin.
 */
export function getAppBaseUrl(): string {
  const envUrlR = env.NEXT_PUBLIC_APP_URL_R || (typeof process !== "undefined" ? process.env.NEXT_PUBLIC_APP_URL_R : undefined);
  if (envUrlR) return envUrlR.replace(/\/+$/, "");

  const envUrl = env.NEXT_PUBLIC_APP_URL || (typeof process !== "undefined" ? process.env.NEXT_PUBLIC_APP_URL : undefined);
  if (envUrl) return envUrl.replace(/\/+$/, "");

  if (typeof window !== "undefined") {
    return window.location.origin;
  }

  return "";
}

/**
 * Generates standard HTML iframe snippet.
 */
export function generateIframeSnippet({
  formId,
  width = "100%",
  height = 700,
  baseUrl,
  title = "Riven Form",
}: GenerateIframeOptions): string {
  const domain = (baseUrl || getAppBaseUrl()).replace(/\/+$/, "");
  const embedUrl = `${domain}/form/${formId}?embed=true`;

  return `<iframe
  src="${embedUrl}"
  width="${width}"
  height="${height}"
  loading="lazy"
  frameborder="0"
  style="border:0;border-radius:12px;overflow:hidden;width:100%;min-height:${height}px;"
  title="${title.replace(/"/g, "&quot;")}"
  allowfullscreen>
</iframe>`;
}

/**
 * Generates React / JSX iframe component snippet.
 */
export function generateReactSnippet({
  formId,
  height = 700,
  baseUrl,
  title = "Riven Form",
}: GenerateIframeOptions): string {
  const domain = (baseUrl || getAppBaseUrl()).replace(/\/+$/, "");
  const embedUrl = `${domain}/form/${formId}?embed=true`;

  return `export function RivenFormEmbed() {
  return (
    <iframe
      src="${embedUrl}"
      width="100%"
      height="${height}"
      loading="lazy"
      style={{
        border: 0,
        borderRadius: "12px",
        overflow: "hidden",
        width: "100%",
        minHeight: "${height}px",
      }}
      title="${title.replace(/"/g, "&quot;")}"
      allowFullScreen
    />
  );
}`;
}

/**
 * Generates Webflow / HTML Embed snippet with auto-resizing script hint.
 */
export function generateWebflowSnippet({
  formId,
  height = 700,
  baseUrl,
  title = "Riven Form",
}: GenerateIframeOptions): string {
  const domain = (baseUrl || getAppBaseUrl()).replace(/\/+$/, "");
  const embedUrl = `${domain}/form/${formId}?embed=true`;

  return `<!-- Riven Form Webflow Embed -->
<iframe
  id="riven-form-${formId}"
  src="${embedUrl}"
  width="100%"
  height="${height}"
  loading="lazy"
  frameborder="0"
  style="border:0;border-radius:12px;overflow:hidden;width:100%;min-height:${height}px;"
  title="${title.replace(/"/g, "&quot;")}"
  allowfullscreen>
</iframe>`;
}
