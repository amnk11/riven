export function isImageKitDeliveryUrl(input: string, endpoint?: string): boolean {
  if (!URL.canParse(input)) return false;
  const url = new URL(input);
  if (url.protocol !== "https:" || url.username || url.password || url.port) return false;
  if (!endpoint) return url.hostname === "ik.imagekit.io";
  if (!URL.canParse(endpoint)) return false;
  const base = new URL(endpoint);
  const prefix = base.pathname.replace(/\/$/, "") + "/";
  return base.protocol === "https:" && !base.username && !base.password &&
    url.origin === base.origin && url.pathname.startsWith(prefix);
}
