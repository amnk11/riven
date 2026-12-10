export class AIError extends Error {
  readonly code: string;
  readonly isRetryable: boolean;
  readonly provider?: string;
  readonly details?: unknown;

  constructor(
    message: string,
    options: {
      code?: string;
      isRetryable?: boolean;
      provider?: string;
      details?: unknown;
      cause?: unknown;
    } = {}
  ) {
    super(message);
    this.name = "AIError";
    this.code = options.code ?? "AI_ERROR";
    this.isRetryable = options.isRetryable ?? false;
    this.provider = options.provider;
    this.details = options.details;
    if (options.cause) {
      this.cause = options.cause;
    }
    Object.setPrototypeOf(this, new.target.prototype);
  }
}

export class AIRateLimitError extends AIError {
  readonly retryAfterSeconds?: number;

  constructor(
    message = "AI provider rate limit exceeded",
    options: {
      provider?: string;
      retryAfterSeconds?: number;
      details?: unknown;
      cause?: unknown;
    } = {}
  ) {
    super(message, {
      code: "AI_RATE_LIMIT",
      isRetryable: true,
      provider: options.provider,
      details: options.details,
      cause: options.cause,
    });
    this.name = "AIRateLimitError";
    this.retryAfterSeconds = options.retryAfterSeconds;
  }
}

export class AIAuthenticationError extends AIError {
  constructor(
    message = "AI provider authentication failed - check API key",
    options: {
      provider?: string;
      details?: unknown;
      cause?: unknown;
    } = {}
  ) {
    super(message, {
      code: "AI_AUTH_ERROR",
      isRetryable: false,
      provider: options.provider,
      details: options.details,
      cause: options.cause,
    });
    this.name = "AIAuthenticationError";
  }
}

export class AIValidationError extends AIError {
  constructor(
    message = "AI response validation failed",
    options: {
      provider?: string;
      details?: unknown;
      cause?: unknown;
    } = {}
  ) {
    super(message, {
      code: "AI_VALIDATION_ERROR",
      isRetryable: false,
      provider: options.provider,
      details: options.details,
      cause: options.cause,
    });
    this.name = "AIValidationError";
  }
}

export class AITimeoutError extends AIError {
  constructor(
    message = "AI request timed out",
    options: {
      provider?: string;
      details?: unknown;
      cause?: unknown;
    } = {}
  ) {
    super(message, {
      code: "AI_TIMEOUT",
      isRetryable: true,
      provider: options.provider,
      details: options.details,
      cause: options.cause,
    });
    this.name = "AITimeoutError";
  }
}

export class AIProviderUnavailableError extends AIError {
  constructor(
    message = "AI provider is currently unavailable or returned a server error",
    options: {
      provider?: string;
      details?: unknown;
      cause?: unknown;
    } = {}
  ) {
    super(message, {
      code: "AI_PROVIDER_UNAVAILABLE",
      isRetryable: true,
      provider: options.provider,
      details: options.details,
      cause: options.cause,
    });
    this.name = "AIProviderUnavailableError";
  }
}

export class AIPromptInjectionError extends AIError {
  constructor(
    message = "Potential prompt injection detected in user input",
    options: {
      details?: unknown;
      cause?: unknown;
    } = {}
  ) {
    super(message, {
      code: "AI_PROMPT_INJECTION",
      isRetryable: false,
      details: options.details,
      cause: options.cause,
    });
    this.name = "AIPromptInjectionError";
  }
}
