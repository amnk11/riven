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

export class GeminiProvider implements AIProvider {
  readonly name: AIProviderName = "gemini";
  private apiKey: string;
  private defaultModel: string;
  private timeoutMs: number;

  constructor(options?: {
    apiKey?: string;
    defaultModel?: string;
    timeoutMs?: number;
  }) {
    this.apiKey = options?.apiKey || aiEnv.GEMINI_API_KEY || "";
    this.defaultModel =
      options?.defaultModel || aiEnv.GEMINI_MODEL || DEFAULT_MODELS.gemini;
    this.timeoutMs =
      options?.timeoutMs || aiEnv.AI_REQUEST_TIMEOUT_MS || 30000;
  }

  async generateStructuredOutput<T>(request: AIRequest): Promise<AIResponse<T>> {
    if (!this.apiKey) {
      throw new AIAuthenticationError("GEMINI_API_KEY is not configured", {
        provider: this.name,
      });
    }

    const model = request.model || this.defaultModel;
    const startTime = Date.now();

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), this.timeoutMs);

    try {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${this.apiKey}`;

      const contents = [
        {
          role: "user",
          parts: [
            {
              text: `${request.systemPrompt}\n\nUser Request:\n${request.userPrompt}`,
            },
          ],
        },
      ];

      const response = await fetch(url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          contents,
          generationConfig: {
            responseMimeType: "application/json",
            temperature: request.temperature ?? 0.3,
            maxOutputTokens: request.maxTokens ?? aiEnv.AI_MAX_OUTPUT_TOKENS,
          },
        }),
        signal: controller.signal,
      });

      clearTimeout(timer);

      if (!response.ok) {
        const errorText = await response.text().catch(() => "");
        let parsedError: any = {};
        try {
          parsedError = JSON.parse(errorText);
        } catch {
          // ignore
        }

        if (response.status === 400 && parsedError.error?.status === "INVALID_ARGUMENT") {
          throw new AIValidationError(
            `Gemini invalid argument: ${parsedError.error?.message || errorText}`,
            { provider: this.name, details: parsedError }
          );
        }

        if (response.status === 401 || response.status === 403) {
          throw new AIAuthenticationError(
            `Gemini authentication failed (${response.status}): ${parsedError.error?.message || errorText}`,
            { provider: this.name, details: parsedError }
          );
        }

        if (response.status === 429) {
          throw new AIRateLimitError(
            `Gemini rate limit exceeded: ${parsedError.error?.message || errorText}`,
            { provider: this.name, details: parsedError }
          );
        }

        if (response.status === 404 || response.status >= 500) {
          throw new AIProviderUnavailableError(
            `Gemini server error (${response.status}): ${parsedError.error?.message || errorText}`,
            { provider: this.name, details: parsedError }
          );
        }

        throw new AIError(
          `Gemini API request failed with status ${response.status}: ${parsedError.error?.message || errorText}`,
          { provider: this.name, details: parsedError }
        );
      }

      const json = await response.json();
      const latencyMs = Date.now() - startTime;

      const candidate = json.candidates?.[0];
      let rawText = candidate?.content?.parts?.[0]?.text || "";

      if (!rawText) {
        throw new AIValidationError("Gemini returned empty response content", {
          provider: this.name,
        });
      }

      // In case markdown wrapping was included
      rawText = rawText.trim();
      if (rawText.startsWith("```json")) {
        rawText = rawText.replace(/^```json\s*/, "").replace(/\s*```$/, "");
      } else if (rawText.startsWith("```")) {
        rawText = rawText.replace(/^```\s*/, "").replace(/\s*```$/, "");
      }

      let parsedData: T;
      try {
        parsedData = JSON.parse(rawText) as T;
      } catch (err) {
        throw new AIValidationError(
          `Failed to parse JSON response from Gemini: ${err instanceof Error ? err.message : String(err)}`,
          {
            provider: this.name,
            details: { rawText },
            cause: err,
          }
        );
      }

      const usageMetadata = json.usageMetadata || {};
      const usage: TokenUsage = {
        inputTokens: usageMetadata.promptTokenCount ?? 0,
        outputTokens: usageMetadata.candidatesTokenCount ?? 0,
        totalTokens: usageMetadata.totalTokenCount ?? 0,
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
          `Gemini request timed out after ${this.timeoutMs}ms`,
          { provider: this.name, cause: err }
        );
      }

      if (err instanceof AIError) {
        throw err;
      }

      logger.error("Gemini provider request failed");
      throw new AIProviderUnavailableError(
        "Gemini request failed",
        { provider: this.name, cause: err }
      );
    }
  }

  async isHealthy(): Promise<boolean> {
    return Boolean(this.apiKey && this.apiKey.length > 0);
  }
}
