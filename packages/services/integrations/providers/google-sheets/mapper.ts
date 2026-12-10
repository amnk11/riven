import type { IntegrationSubmissionPayload } from '../../types'
import type { GoogleSheetsConfig } from './schema'

/**
 * Maps form submission values to a flat row array matching the configured column order.
 * System columns (Submission ID, Submitted At) are prepended if configured.
 */
export function mapSubmissionToRow(
  submission: IntegrationSubmissionPayload,
  config: GoogleSheetsConfig,
): string[] {
  const row: string[] = []

  // System columns first - submissionId is ALWAYS prepended to ensure idempotency and tracing
  row.push(submission.submissionId)
  
  if (config.includeTimestamp) {
    row.push(submission.submittedAt.toISOString())
  }

  // Create a lookup map from formFieldId to value
  const valueMap = new Map<string, string>()
  for (const v of submission.values) {
    valueMap.set(v.formFieldId, v.value)
  }

  // Map each configured field in order
  for (const mapping of config.fieldMapping) {
    row.push(valueMap.get(mapping.formFieldId) ?? '')
  }

  return row
}
