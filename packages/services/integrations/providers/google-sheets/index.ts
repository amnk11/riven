import type { IntegrationProvider, IntegrationSubmissionPayload, ProviderExecutionResult } from '../../types'
import { googleSheetsConfigSchema, googleSheetsCredentialsSchema } from './schema'
import type { GoogleSheetsConfig, GoogleSheetsCredentials } from './schema'
import { GoogleSheetsClient, GoogleApiError } from './client'
import { mapSubmissionToRow } from './mapper'

export class GoogleSheetsProvider implements IntegrationProvider<GoogleSheetsConfig, GoogleSheetsCredentials> {
  readonly providerId = 'google_sheets' as const

  validateConfig(raw: unknown): GoogleSheetsConfig {
    return googleSheetsConfigSchema.parse(raw)
  }

  validateCredentials(raw: unknown): GoogleSheetsCredentials {
    return googleSheetsCredentialsSchema.parse(raw)
  }

  async executeDelivery(
    submission: IntegrationSubmissionPayload,
    config: GoogleSheetsConfig,
    credentials: GoogleSheetsCredentials,
    onCredentialsRefreshed?: (updated: { accessToken: string; expiresAt: number; refreshToken?: string }) => Promise<void>,
  ): Promise<ProviderExecutionResult> {
    const client = new GoogleSheetsClient(
      credentials.accessToken, 
      credentials.refreshToken, 
      credentials.expiresAt,
      onCredentialsRefreshed,
    )

    try {
      const row = mapSubmissionToRow(submission, config)
      if (await client.hasSubmission(config.spreadsheetId, config.sheetId, submission.submissionId)) return {success:true};
      await client.appendRow(config.spreadsheetId, config.sheetId, row)
      return { success: true }
    } catch (error: unknown) {
      return this.normalizeError(error)
    }
  }

  async executeDeliveryBatch(
    submissions: IntegrationSubmissionPayload[],
    config: GoogleSheetsConfig,
    credentials: GoogleSheetsCredentials,
    onCredentialsRefreshed?: (updated: { accessToken: string; expiresAt: number; refreshToken?: string }) => Promise<void>,
  ): Promise<ProviderExecutionResult[]> {
    const client = new GoogleSheetsClient(
      credentials.accessToken, 
      credentials.refreshToken, 
      credentials.expiresAt,
      onCredentialsRefreshed,
    )

    try {
      const rows = submissions.map(sub => mapSubmissionToRow(sub, config))
      await client.appendRowsBatch(config.spreadsheetId, config.sheetId, rows)
      return submissions.map(() => ({ success: true }))
    } catch (error: unknown) {
      const normalizedError = this.normalizeError(error)
      // In Google Sheets, a batchUpdate either fully succeeds or fully fails. 
      // If it fails, all submissions in the batch share the same error.
      return submissions.map(() => normalizedError)
    }
  }

  async refreshCredentials(credentials: GoogleSheetsCredentials): Promise<string | null> {
    const client = new GoogleSheetsClient(credentials.accessToken, credentials.refreshToken, credentials.expiresAt)
    const refreshed = await client.getRefreshedCredentials()
    if (!refreshed) return null

    const updatedCredentials: GoogleSheetsCredentials = {
      ...credentials,
      accessToken: refreshed.accessToken,
      expiresAt: refreshed.expiresAt,
    }
    return JSON.stringify(updatedCredentials)
  }

  private normalizeError(error: unknown): ProviderExecutionResult {
    if (error instanceof GoogleApiError) {
      const status = error.statusCode

      if (status === 401) {
        return { success: false, errorType: 'REAUTH_REQUIRED', message: 'Google authentication failed. Please reconnect.', rawError: error.responseBody }
      }
      if (status === 403) {
        return { success: false, errorType: 'NON_RETRYABLE', message: 'Access denied to the Google Sheet.', rawError: error.responseBody }
      }
      if (status === 404) {
        return { success: false, errorType: 'NON_RETRYABLE', message: 'Spreadsheet or sheet not found.', rawError: error.responseBody }
      }
      if (status === 429 || (status >= 500 && status <= 599)) {
        return { success: false, errorType: 'RETRYABLE', message: `Google API error: ${status}`, rawError: error.responseBody }
      }
      return { success: false, errorType: 'NON_RETRYABLE', message: `Google API error: ${status}`, rawError: error.responseBody }
    }

    if (error instanceof Error && error.name === 'AbortError') {
      return { success: false, errorType: 'RETRYABLE', message: 'Request timed out' }
    }

    const message = error instanceof Error ? error.message : String(error)
    return { success: false, errorType: 'RETRYABLE', message }
  }
}
