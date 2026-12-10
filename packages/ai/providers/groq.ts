import {
  AIProvider,
  AIProviderName,
  AIRequest,
  AIResponse,
  TokenUsage,
} from "../types";
import {
  AIAuthenticationError,
  AIError,
  AIProviderUnavailableError,
  AIRateLimitError,
  AITimeoutError,
  AIValidationError,
} from "../errors";
import { calculateCost, DEFAULT_MODELS } from "../config";
import { aiEnv } from "../env";
import { logger } from "@repo/logger";

export class GroqProvider implements AIProvider {
  readonly name: AIProviderName = "groq";
  private apiKey: string;
  private defaultModel: string;
  private timeoutMs: number;

  constructor(options?: {
    apiKey?: string;
    defaultModel?: string;
    timeoutMs?: number;
  }) {
    this.apiKey = options?.apiKey || aiEnv.GROQ_API_KEY || "";
    this.defaultModel =
      options?.defaultModel || aiEnv.GROQ_MODEL || DEFAULT_MODELS.groq;
    this.timeoutMs =
      options?.timeoutMs || aiEnv.AI_REQUEST_TIMEOUT_MS || 30000;
  }

  async generateStructuredOutput<T>(request: AIRequest): Promise<AIResponse<T>> {
    if (!this.apiKey) {
      throw new AIAuthenticationError("GROQ_API_KEY is not configured", {
        provider: this.name,
      });
    }

    const model = request.model || this.defaultModel;
    const startTime = Date.now();

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), this.timeoutMs);

    try {
      const response = await fetch(
        "https://api.groq.com/openai/v1/chat/completions",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${this.apiKey}`,
          },
          body: JSON.stringify({
            model,
            messages: [
              { role: "system", content: request.systemPrompt },
              { role: "user", content: request.userPrompt },
            ],
            response_format: { type: "json_object" },
            temperature: request.temperature ?? 0.3,
            max_tokens: request.maxTokens ?? aiEnv.AI_MAX_OUTPUT_TOKENS,
          }),
          signal: controller.signal,
        }
      );

      clearTimeout(timer);

      if (!response.ok) {
        const errorText = await response.text().catch(() => "");
        let parsedError: any = {};
        try {
          parsedError = JSON.parse(errorText);
        } catch {
          // ignore
        }

        if (response.status === 401 || response.status === 403) {
          throw new AIAuthenticationError(
            `Groq authentication failed (${response.status}): ${parsedError.error?.message || errorText}`,
            { provider: this.name, details: parsedError }
          );
        }

        if (response.status === 429) {
          const retryAfterHeader = response.headers.get("retry-after");
          const retryAfterSeconds = retryAfterHeader
            ? parseInt(retryAfterHeader, 10)
            : undefined;
          throw new AIRateLimitError(
            `Groq rate limit exceeded: ${parsedError.error?.message || errorText}`,
            {
              provider: this.name,
              retryAfterSeconds,
              details: parsedError,
            }
          );
        }

        if (response.status === 404 || response.status >= 500) {
          throw new AIProviderUnavailableError(
            `Groq provider unavailable (${response.status}): ${parsedError.error?.message || errorText}`,
            { provider: this.name, details: parsedError }
          );
        }

        throw new AIError(
          `Groq API request failed with status ${response.status}: ${parsedError.error?.message || errorText}`,
          { provider: this.name, details: parsedError }
        );
      }

      const json = await response.json();
      const latencyMs = Date.now() - startTime;

      const rawText = json.choices?.[0]?.message?.content || "";
      if (!rawText) {
        throw new AIValidationError("Groq returned empty response content", {
          provider: this.name,
        });
      }

      let parsedData: T;
      try {
        parsedData = JSON.parse(rawText) as T;
      } catch (err) {
        throw new AIValidationError(
          `Failed to parse JSON response from Groq: ${err instanceof Error ? err.message : String(err)}`,
          {
            provider: this.name,
            details: { rawText },
            cause: err,
          }
        );
      }

      const usage: TokenUsage = {
        inputTokens: json.usage?.prompt_tokens ?? 0,
        outputTokens: json.usage?.completion_tokens ?? 0,
        totalTokens: json.usage?.total_tokens ?? 0,
      };

      const estimatedCost = calculateCost(this.name, model, usage);

      return {
        data: parsedData,
        rawText,
        usage,
        provider: this.name,
        model,
        latencyMs,
        requestId: request.requestId,
        estimatedCost,
      };
    } catch (err: any) {
      clearTimeout(timer);

      if (err.name === "AbortError") {
        throw new AITimeoutError(
          `Groq request timed out after ${this.timeoutMs}ms`,
          { provider: this.name, cause: err }
        );
      }

      if (err instanceof AIError) {
        throw err;
      }

      logger.error("Groq provider request failed");
      throw new AIProviderUnavailableError(
        "Groq request failed",
        { provider: this.name, cause: err }
      );
    }
  }

  async isHealthy(): Promise<boolean> {
    return Boolean(this.apiKey && this.apiKey.length > 0);
  }
}
