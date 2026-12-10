import { AIProvider, AIRequest, AIResponse } from "../types";
import { AIError } from "../errors";
import { AI_CONFIG } from "../config";
import { logger } from "@repo/logger";

export interface ProviderRouterResult<T> {
  response: AIResponse<T>;
  fallbackUsed: boolean;
  attempts: number;
}

export class AIProviderRouter {
  private primary: AIProvider;
  private fallback?: AIProvider;

  constructor(options: { primary: AIProvider; fallback?: AIProvider }) {
    this.primary = options.primary;
    this.fallback = options.fallback;
  }

  private async sleep(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  async execute<T>(request: AIRequest): Promise<ProviderRouterResult<T>> {
    let attempts = 0;
    let lastError: Error | null = null;

    // Check if primary is healthy / configured
    const primaryHealthy = await this.primary.isHealthy().catch(() => false);

    if (primaryHealthy) {
      for (let i = 0; i <= AI_CONFIG.maxRetries; i++) {
        attempts++;
        try {
          if (i > 0) {
            const delay = AI_CONFIG.retryDelayMs * Math.pow(2, i - 1);
            logger.warn(
              `Retrying primary provider ${this.primary.name} after ${delay}ms... (attempt ${i + 1})`,
              { requestId: request.requestId }
            );
            await this.sleep(delay);
          }

          const response =
            await this.primary.generateStructuredOutput<T>(request);
          return {
            response,
            fallbackUsed: false,
            attempts,
          };
        } catch (err: any) {
          lastError = err;
          const isRetryable = err instanceof AIError ? err.isRetryable : false;

          logger.warn(
            `Primary provider ${this.primary.name} failed`,
            {
              isRetryable,
              attempt: i + 1,
              requestId: request.requestId,
            }
          );

          if (!isRetryable) {
            // Non-retryable error on active configured provider (e.g. prompt injection, bad validation)
            throw err;
          }
        }
      }
    } else {
      logger.warn(
        `Primary provider ${this.primary.name} is not healthy/configured. Checking fallback...`,
        { requestId: request.requestId }
      );
    }

    // Fallback provider attempt if primary exhausted retries or was unconfigured
    if (this.fallback) {
      const fallbackHealthy = await this.fallback
        .isHealthy()
        .catch(() => false);

      if (fallbackHealthy) {
        logger.info(
          `Routing request to fallback provider ${this.fallback.name}`,
          { requestId: request.requestId }
        );

        for (let i = 0; i <= AI_CONFIG.maxRetries; i++) {
          attempts++;
          try {
            if (i > 0) {
              const delay = AI_CONFIG.retryDelayMs * Math.pow(2, i - 1);
              logger.warn(
                `Retrying fallback provider ${this.fallback.name} after ${delay}ms... (attempt ${i + 1})`,
                { requestId: request.requestId }
              );
              await this.sleep(delay);
            }

            const response =
              await this.fallback.generateStructuredOutput<T>(request);
            return {
              response,
              fallbackUsed: true,
              attempts,
            };
          } catch (err: any) {
            lastError = err;
            const isRetryable =
              err instanceof AIError ? err.isRetryable : false;

            logger.warn(
              `Fallback provider ${this.fallback.name} failed`,
              {
                isRetryable,
                attempt: i + 1,
                requestId: request.requestId,
              }
            );

            if (!isRetryable) {
              throw err;
            }
          }
        }
      }
    }

    if (lastError) {
      throw lastError;
    }

    throw new AIError(
      "No healthy AI providers are available to fulfill the request"
    );
  }

  async isHealthy(): Promise<{ primary: boolean; fallback: boolean }> {
    const [primary, fallback] = await Promise.all([
      this.primary.isHealthy().catch(() => false),
      this.fallback ? this.fallback.isHealthy().catch(() => false) : false,
    ]);

    return { primary, fallback };
  }
}
