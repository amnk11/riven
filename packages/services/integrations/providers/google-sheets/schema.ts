import { z } from 'zod'

// Credentials stored encrypted in the database
export const googleSheetsCredentialsSchema = z.object({
  accessToken: z.string(),
  refreshToken: z.string(),
  expiresAt: z.number(), // Unix timestamp in milliseconds
  tokenType: z.string().default('Bearer'),
})
export type GoogleSheetsCredentials = z.infer<typeof googleSheetsCredentialsSchema>

// Field mapping entry
export const fieldMappingEntrySchema = z.object({
  formFieldId: z.string().uuid(),
  columnHeader: z.string().min(1),
})

// Form integration config stored in the database as JSONB
export const googleSheetsConfigSchema = z.object({
  version: z.literal(1),
  spreadsheetId: z.string().min(1),
  sheetId: z.number(), // numeric worksheet ID (gid)
  sheetName: z.string().min(1), // worksheet title for Sheets API
  fieldMapping: z.array(fieldMappingEntrySchema).min(1),
  includeSubmissionId: z.boolean().default(true),
  includeTimestamp: z.boolean().default(true),
})
export type GoogleSheetsConfig = z.infer<typeof googleSheetsConfigSchema>
