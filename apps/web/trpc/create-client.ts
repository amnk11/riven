import { httpLink, httpBatchStreamLink } from "@repo/trpc/client";
import { env } from "~/env.js";

interface CreateTRPCHttpBatchClientClientOpts {
  enableStreaming?: boolean;
}

const getTRPCUrl = () => {
  const url = env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000/trpc";
  if (url.endsWith("/trpc")) return url;
  return `${url.replace(/\/$/, "")}/trpc`;
};

export const createTRPCHttpBatchClientClient = (opts?: CreateTRPCHttpBatchClientClientOpts) => {
  const c = opts?.enableStreaming === false ? httpLink : httpBatchStreamLink;
  return c({
    url: getTRPCUrl(),
    maxItems: 10,
    fetch(url, options) {
      return fetch(url, {
        ...options,
        credentials: "include",  
      });
    },
  });
};

