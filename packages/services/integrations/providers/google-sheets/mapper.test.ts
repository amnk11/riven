import { expect, test, describe } from 'vitest'
import { mapSubmissionToRow } from './mapper'
import type { IntegrationSubmissionPayload } from '../../types'
import type { GoogleSheetsConfig } from './schema'

describe('Google Sheets Mapper', () => {
  const mockSubmission: IntegrationSubmissionPayload = {
    submissionId: 'sub-123',
    formId: 'form-123',
    formTitle: 'Test Form',
    submittedAt: new Date('2024-01-01T12:00:00Z'),
    values: [
      { formFieldId: 'field-1', label: 'Name', labelKey: 'name', type: 'TEXT', value: 'Alice' },
      { formFieldId: 'field-2', label: 'Age', labelKey: 'age', type: 'NUMBER', value: '30' },
    ]
  }

  const baseConfig: GoogleSheetsConfig = {
    version: 1,
    spreadsheetId: 'sheet-123',
    sheetId: 0,
    sheetName: 'Responses',
    includeSubmissionId: true,
    includeTimestamp: true,
    fieldMapping: [
      { formFieldId: 'field-1', columnHeader: 'Name' },
      { formFieldId: 'field-2', columnHeader: 'Age' }
    ]
  }

  test('prepends submissionId unconditionally for idempotency', () => {
    const config = { ...baseConfig, includeSubmissionId: false }
    const row = mapSubmissionToRow(mockSubmission, config)
    
    // Even though includeSubmissionId is false, it MUST be prepended
    expect(row[0]).toBe('sub-123')
    expect(row[1]).toBe('2024-01-01T12:00:00.000Z')
    expect(row[2]).toBe('Alice')
    expect(row[3]).toBe('30')
  })

  test('respects includeTimestamp config', () => {
    const config = { ...baseConfig, includeTimestamp: false }
    const row = mapSubmissionToRow(mockSubmission, config)
    
    expect(row[0]).toBe('sub-123')
    // Timestamp is skipped, so Name is at index 1
    expect(row[1]).toBe('Alice')
    expect(row[2]).toBe('30')
  })

  test('maps fields in the exact order specified by fieldMapping', () => {
    const config = {
      ...baseConfig,
      fieldMapping: [
        { formFieldId: 'field-2', columnHeader: 'Age' }, // Age first
        { formFieldId: 'field-1', columnHeader: 'Name' }  // Name second
      ]
    }
    const row = mapSubmissionToRow(mockSubmission, config)
    
    expect(row[0]).toBe('sub-123')
    expect(row[1]).toBe('2024-01-01T12:00:00.000Z')
    expect(row[2]).toBe('30') // Age
    expect(row[3]).toBe('Alice') // Name
  })

  test('inserts empty string for missing submission values', () => {
    const incompleteSubmission: IntegrationSubmissionPayload = {
      ...mockSubmission,
      values: [
        { formFieldId: 'field-1', label: 'Name', labelKey: 'name', type: 'TEXT', value: 'Alice' }
        // field-2 is missing
      ]
    }
    const row = mapSubmissionToRow(incompleteSubmission, baseConfig)
    
    expect(row[0]).toBe('sub-123')
    expect(row[1]).toBe('2024-01-01T12:00:00.000Z')
    expect(row[2]).toBe('Alice')
    expect(row[3]).toBe('') // Empty string for missing field-2
  })
})
