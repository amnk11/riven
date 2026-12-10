import { z } from "zod";

const aiEnvSchema = z.object({
  GROQ_API_KEY: z.string().optional(),
  GEMINI_API_KEY: z.string().optional(),
  DEFAULT_AI_PROVIDER: z.enum(["groq", "gemini"]).default("groq"),
  GROQ_MODEL: z.string().default("openai/gpt-oss-120b"),
  GEMINI_MODEL: z.string().default("gemini-3.6-flash"),
  AI_REQUEST_TIMEOUT_MS: z.coerce.number().default(30000),
  AI_MAX_INPUT_CHARS: z.coerce.number().default(2000),
  AI_MAX_OUTPUT_TOKENS: z.coerce.number().default(4000),
});

export type AIEnv = z.infer<typeof aiEnvSchema>;

export function getAIEnv(customEnv?: NodeJS.ProcessEnv): AIEnv {
  const source = customEnv || process.env;
  return aiEnvSchema.parse(source);
}

export const aiEnv = getAIEnv();
