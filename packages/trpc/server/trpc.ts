import { initTRPC, TRPCError } from "@trpc/server";
import { OpenApiMeta } from "trpc-to-openapi";

import { createContext } from "./context";
import { auth } from "@repo/auth";

export const tRPCContext = initTRPC.meta<OpenApiMeta>().context<typeof createContext>().create({});

export const router = tRPCContext.router;

export const publicProcedure = tRPCContext.procedure;

export const authenticatedProcedure = tRPCContext.procedure.use(async (options) => {
  const { ctx } = options;

  if (ctx.user) {
    return options.next({
      ctx: {
        ...ctx,
        user: ctx.user,
      },
    });
  }

  throw new TRPCError({ code: "UNAUTHORIZED", message: "User is not logged in" });
});
