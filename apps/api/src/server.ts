import express, { type Request, type Response, type NextFunction } from "express";
import { logger } from "@repo/logger";
import cors from "cors";
import { apiReference } from "@scalar/express-api-reference";
import uploads from "./uploads.js";
import { connectionTimeoutMs, pool } from "@repo/database";

import * as trpcExpress from "@trpc/server/adapters/express";
import { generateOpenApiDocument, createOpenApiExpressMiddleware } from "trpc-to-openapi";

import { serverRouter, createContext } from "@repo/trpc";
import cookieParser from "cookie-parser";

import { env } from "./env.js";

export const app = express();
app.set("etag", false);
app.set("trust proxy", process.env.TRUSTED_PROXY_CIDRS?.split(",") ?? false);

const openApiDocument = generateOpenApiDocument(serverRouter, {
  title: "Riven",
  version: "1.0.0",
  baseUrl: env.BASE_URL.concat("/api"),
});

const allowedOrigins = [
  process.env.CLIENT_URL,
  process.env.NEXT_PUBLIC_APP_URL ? new URL(process.env.NEXT_PUBLIC_APP_URL).origin : undefined,
  process.env.NODE_ENV !== "production" ? "http://localhost:3000" : undefined,

].filter(Boolean) as string[];

import { createRateLimiter } from "./rate-limiter.js";

function trpcOperations(req: Request) {
  const path = decodeURIComponent(req.path).replace(/^\//, "");
  return req.query.batch === "1" ? path.split(",") : [path];
}

const authLimiter = createRateLimiter({ windowMs: 60 * 1000, max: 30, message: "Too many authentication attempts. Please try again in a minute." });
const submitLimiter = createRateLimiter({ windowMs: 60 * 1000, max: 10, cost: req => req.baseUrl.toLowerCase() === "/trpc" ? trpcOperations(req).filter(path => path === "form.submitForm").length : 1, message: "Too many submission attempts. Please try again in a minute." });
const generalApiLimiter = createRateLimiter({ windowMs: 60 * 1000, max: 100, cost: req => req.baseUrl.toLowerCase() === "/trpc" ? trpcOperations(req).length : 1, message: "Too many requests. Please slow down." });
const fileOpLimiter = createRateLimiter({ windowMs: 60 * 1000, max: 5, message: "Too many file operation requests. Please try again in a minute." });
const aiLimiter = createRateLimiter({ windowMs: 60 * 1000, max: 10, cost: req => req.baseUrl.toLowerCase() === "/trpc" ? trpcOperations(req).filter(path => path.startsWith("ai.")).length : 1, message: "Too many AI generation requests. Please wait a minute and try again." });

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(origin)) {
        callback(null, true);
      } else {
        callback(Object.assign(new Error("Origin forbidden"), { status: 403 }));
      }
    },
    credentials: true,
  }),
);

import { toNodeHandler } from "better-auth/node";
import { auth } from "@repo/auth";

app.use("/api/auth", authLimiter, (_req: Request, res: Response, next: NextFunction) => {
  res.setHeader("Cache-Control", "no-store, no-cache, must-revalidate, proxy-revalidate");
  res.setHeader("Pragma", "no-cache");
  res.setHeader("Expires", "0");
  res.setHeader("Surrogate-Control", "no-store");
  next();
});

app.all("/api/auth/*splat", toNodeHandler(auth));

app.use("/uploads", fileOpLimiter, uploads);
app.use(cookieParser());

app.use(express.json({ limit: "100kb" }));

app.use(["/trpc", "/api/form/submitForm"], submitLimiter);

// Apply AI rate limiter to AI generation endpoints
app.use(["/trpc", "/api/ai"], aiLimiter);

// Apply general API rate limiter to all API & tRPC routes
app.use(["/api", "/trpc"], generalApiLimiter);

app.get("/", (_req: Request, res: Response) => {
  return res.json({ message: "Riven is up and running..." });
});

app.get("/ready", async (_req, res) => {
  res.set("Cache-Control", "no-store");
  let deadline: ReturnType<typeof setTimeout> | undefined;
  try {
    await Promise.race([
      pool.query("select 1"),
      new Promise<never>((_, reject) => {
        // Budget for pool acquisition plus the readiness query itself.
        deadline = setTimeout(() => reject(new Error("Readiness deadline exceeded")), connectionTimeoutMs + 2000);
      }),
    ]);
    res.json({ready:true});
  } catch {
    res.status(503).json({ready:false});
  } finally {
    clearTimeout(deadline);
  }
});

app.get("/health", (_req: Request, res: Response) => {
  return res.json({ message: "Riven server is healthy", healthy: true });
});

logger.debug(`openapi.json: ${env.BASE_URL}/openapi.json`);
app.get("/openapi.json", (_req: Request, res: Response) => {
  return res.json(openApiDocument);
});

logger.debug(`docs: ${env.BASE_URL}/docs`);
app.use("/docs", apiReference({url:"/openapi.json"}));

app.use(
  "/api",
  createOpenApiExpressMiddleware({
    router: serverRouter,
    createContext,
  }),
);

app.use(
  "/trpc",
  trpcExpress.createExpressMiddleware({
    maxBatchSize: 10,
    router: serverRouter,
    createContext,
  }),
);

// Global 404 handler
app.use((req: Request, res: Response) => {
  res.status(404).json({ error: `Route ${req.method} ${req.path} not found` });
});

// Global 500 error handler
app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
  void _next;
  const status = err instanceof Error && "status" in err && typeof err.status === "number" && err.status >= 400 && err.status < 500 ? err.status : 500;
  logger.error("Request failed", {status});
  res.status(status).json({error: status === 413 ? "Request too large" : status < 500 ? "Invalid request" : "Internal server error"});
});
export default app;
