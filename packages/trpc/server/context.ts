import type { CreateExpressContextOptions } from "@trpc/server/adapters/express";
import { createCookieFactory, getCookieFactory, clearCookieFactory } from "./utils/cookie";
import { auth } from "@repo/auth";

export interface TRPCCtxUser {
  id: string;
}

export interface TRPCContext {
  createCookie: ReturnType<typeof createCookieFactory>;
  getCookie: ReturnType<typeof getCookieFactory>;
  clearCookie: ReturnType<typeof clearCookieFactory>;
  headers: Headers;
  user?: TRPCCtxUser;
}

export async function createContext({
  req,
  res,
}: CreateExpressContextOptions): Promise<TRPCContext> {
  const headers = new Headers();
  const reqHeaders = (req as any)?.headers || {};
  for (const [key, value] of Object.entries(reqHeaders)) {
    if (typeof value === "string") {
      headers.set(key, value);
    } else if (Array.isArray(value)) {
      headers.set(key, value.join(", "));
    }
  }

  let user: TRPCCtxUser | undefined;
  try {
    const session = await auth.api.getSession({ headers });
    if (session) {
      user = { id: session.user.id };
    }
  } catch (error) {
    // Session resolution failure, user stays undefined
  }

  const ctx: TRPCContext = {
    createCookie: createCookieFactory(res),
    getCookie: getCookieFactory(req),
    clearCookie: clearCookieFactory(res),
    headers,
    user,
  };

  return ctx;
}
export type Context = Awaited<ReturnType<typeof createContext>>;
