// The production site redirects between these two exact hosts. Never infer
// sibling domains for preview deployments, localhost or other tenants.
const productionOrigins = ["https://rivenforms.in", "https://www.rivenforms.in"];

export function getWebOrigins(config: NodeJS.ProcessEnv): string[] {
  const origins = new Set<string>();
  for (const value of [config.CLIENT_URL, config.NEXT_PUBLIC_APP_URL]) {
    if (!value?.trim()) continue;
    const url = new URL(value.trim());
    if (!["https:", "http:"].includes(url.protocol) || url.username || url.password) {
      throw new Error("Expected a web origin in CLIENT_URL or NEXT_PUBLIC_APP_URL");
    }
    origins.add(url.origin);
  }
  if (productionOrigins.some(origin => origins.has(origin))) {
    for (const origin of productionOrigins) origins.add(origin);
  }
  if (!["production", "prod"].includes(config.NODE_ENV ?? "")) {
    origins.add("http://localhost:3000");
  }
  return [...origins];
}
