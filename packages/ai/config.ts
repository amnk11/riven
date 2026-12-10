import { EstimatedCost, TokenUsage } from "./types";

export interface ModelPricing {
  inputCostPer1M: number;
  outputCostPer1M: number;
}

export const MODEL_PRICING: Record<string, ModelPricing> = {
  "llama-3.3-70b-versatile": {
    inputCostPer1M: 0.59,
    outputCostPer1M: 0.79,
  },
  "openai/gpt-oss-120b": {
    inputCostPer1M: 0.15,
    outputCostPer1M: 0.6,
  },
  "openai/gpt-oss-20b": {
    inputCostPer1M: 0.075,
    outputCostPer1M: 0.3,
  },
  "gemini-2.0-flash": {
    inputCostPer1M: 0.1,
    outputCostPer1M: 0.4,
  },
  "gemini-2.0-flash-lite": {
    inputCostPer1M: 0.0375,
    outputCostPer1M: 0.15,
  },
};

export const DEFAULT_MODELS = {
  groq: "openai/gpt-oss-120b",
  gemini: "gemini-3.6-flash",
} as const;

export const AI_CONFIG = {
  maxInputChars: 2000,
  maxOutputTokens: 4000,
  defaultTimeoutMs: 30000,
  maxRetries: 1,
  retryDelayMs: 500,
} as const;

export function calculateCost(
  _provider: string,
  model: string,
  usage: TokenUsage
): EstimatedCost {
  const pricing = MODEL_PRICING[model] || {
    inputCostPer1M: 0.5,
    outputCostPer1M: 1.0,
  };

  const inputCostUsd = (usage.inputTokens / 1_000_000) * pricing.inputCostPer1M;
  const outputCostUsd =
    (usage.outputTokens / 1_000_000) * pricing.outputCostPer1M;
  const totalCostUsd = inputCostUsd + outputCostUsd;

  return {
    inputCostUsd: Number(inputCostUsd.toFixed(6)),
    outputCostUsd: Number(outputCostUsd.toFixed(6)),
    totalCostUsd: Number(totalCostUsd.toFixed(6)),
  };
}
