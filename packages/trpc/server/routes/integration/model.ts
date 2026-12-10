import { z } from 'zod'

export const getConnectionsInput = z.object({})

export const getConnectionsOutput = z.array(z.object({
  id: z.string().uuid(),
  provider: z.string(),
  accountId: z.string().nullable(),
  accountName: z.string().nullable(),
  createdAt: z.date().nullable(),
}))

export const disconnectInput = z.object({
  connectionId: z.string().uuid(),
})

export const getFormIntegrationsInput = z.object({
  formId: z.string().uuid(),
})

export const getFormIntegrationsOutput = z.array(z.object({
  id: z.string().uuid(),
  connectionId: z.string().uuid().nullable(),
  provider: z.string(),
  config: z.unknown(),
  isActive: z.boolean(),
  createdAt: z.date().nullable(),
}))

export const updateGoogleSheetsConfigInput = z.object({
  formId: z.string().uuid(),
  connectionId: z.string().uuid(),
  config: z.unknown(), // validated by provider later
  isActive: z.boolean(),
})

export const getGoogleWorksheetsInput = z.object({
  connectionId: z.string().uuid(),
  spreadsheetId: z.string(),
})

export const getGoogleWorksheetsOutput = z.array(z.object({
  sheetId: z.number(),
  title: z.string(),
}))

export const getGoogleSheetHeadersInput = z.object({
  connectionId: z.string().uuid(),
  spreadsheetId: z.string(),
  sheetId: z.number(),
})

export const getGoogleSheetHeadersOutput = z.array(z.string())

export const createGoogleSpreadsheetInput = z.object({
  connectionId: z.string().uuid(),
  title: z.string(),
  headers: z.array(z.string()),
})

export const createGoogleSpreadsheetOutput = z.object({
  spreadsheetId: z.string(),
  sheetId: z.number().optional(),
})

export const getDeliveryStatusInput = z.object({
  formId: z.string().uuid(),
})

export const getDeliveryStatusOutput = z.object({
  total: z.number(),
  succeeded: z.number(),
  failed: z.number(),
  pending: z.number(),
  reauthRequired: z.number(),
  recentFailures: z.array(z.object({
    id: z.string().uuid(),
    submissionId: z.string().uuid(),
    status: z.string(),
    lastError: z.unknown().nullable(),
    attemptCount: z.number(),
    createdAt: z.date().nullable(),
  })),
})
