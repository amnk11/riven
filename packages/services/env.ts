import { z } from "zod";

const isProduction = process.env.NODE_ENV === 'production';

const envSchema = z.object({
  JWT_SECRET: z.string().describe("secret key for jwt token"),
  GOOGLE_INTEGRATION_CLIENT_ID: isProduction ? z.string().min(1, "Required in production") : z.string().optional(),
  GOOGLE_INTEGRATION_CLIENT_SECRET: isProduction ? z.string().min(1, "Required in production") : z.string().optional(),
  INTEGRATION_ENCRYPTION_KEY: isProduction ? z.string().regex(/^[0-9a-fA-F]{64}$/, "Must be a 64-char hex string") : z.string().optional(),
});

function createEnv(env: NodeJS.ProcessEnv) {
  const safeParseResult = envSchema.safeParse(env);
  if (!safeParseResult.success) throw new Error(safeParseResult.error.message);
  return safeParseResult.data;
}

export const env = createEnv(process.env);
