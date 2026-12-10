"use client";

import { createAuthClient } from "better-auth/react";

const getBaseUrl = () => {
  let url = "http://localhost:3000";
  if (typeof window !== "undefined") {
    url = window.location.origin;
  } else if (process.env.NEXT_PUBLIC_APP_URL || process.env.BETTER_AUTH_URL) {
    url = process.env.NEXT_PUBLIC_APP_URL || process.env.BETTER_AUTH_URL || url;
  }
  return url
    .trim()
    .replace(/\/$/, "")
    .replace(/\/api\/auth$/i, "")
    .replace(/\/api$/i, "");
};

export const authClient = createAuthClient({
  baseURL: getBaseUrl(),
  fetchOptions: {
    cache: "no-store",
  },
});
