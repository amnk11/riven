/** Submission data passed to providers for delivery */
export interface IntegrationSubmissionPayload {
  submissionId: string;
  formId: string;
  formTitle: string;
  submittedAt: Date;
  values: Array<{
    formFieldId: string;
    label: string;
    labelKey: string;
    type: string;
    value: string;
  }>;
}

/** Result returned by a provider after attempting delivery */
export type ProviderExecutionResult =
  | { success: true; externalId?: string; responseData?: Record<string, unknown> }
  | { success: false; errorType: ProviderErrorType; message: string; rawError?: unknown };

/** Categorized error types for the retry engine */
export type ProviderErrorType = 'RETRYABLE' | 'NON_RETRYABLE' | 'REAUTH_REQUIRED';

/** The contract every integration provider must implement */
export interface IntegrationProvider<TConfig = unknown, TCredentials = unknown> {
  readonly providerId: string;

  /** Validate and parse raw config from the database */
  validateConfig(raw: unknown): TConfig;

  /** Validate and parse raw decrypted credentials */
  validateCredentials(raw: unknown): TCredentials;

  /** Execute the delivery to the external service */
  executeDelivery(
    submission: IntegrationSubmissionPayload,
    config: TConfig,
    credentials: TCredentials,
    onCredentialsRefreshed?: (updated: { accessToken: string; expiresAt: number; refreshToken?: string }) => Promise<void>,
  ): Promise<ProviderExecutionResult>;

  /** Optional: Execute multiple deliveries to the external service in a single batch */
  executeDeliveryBatch?(
    submissions: IntegrationSubmissionPayload[],
    config: TConfig,
    credentials: TCredentials,
    onCredentialsRefreshed?: (updated: { accessToken: string; expiresAt: number; refreshToken?: string }) => Promise<void>,
  ): Promise<ProviderExecutionResult[]>;

  /** Optional: refresh credentials if access token expired. Returns new credentials JSON string or null if refresh not possible. */
  refreshCredentials?(credentials: TCredentials): Promise<string | null>;
}

/** Delivery status enum matching the database */
export type DeliveryStatus = 'PENDING' | 'PROCESSING' | 'SUCCEEDED' | 'FAILED' | 'REAUTH_REQUIRED';

/** Provider identifiers matching the database enum */
export type IntegrationProviderType = 'google_sheets';
