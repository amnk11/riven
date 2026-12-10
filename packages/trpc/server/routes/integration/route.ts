import { TRPCError } from "@trpc/server"
import { authenticatedProcedure, router } from "../../trpc"
import { generatePath } from "../../utils/path-generator"
import { db, eq, and, sql, inArray } from "@repo/database"
import { integrationConnectionsTable, formIntegrationsTable, integrationDeliveriesTable } from "@repo/database/models/integrations"
import { formsTable } from "@repo/database/models/form"
import { persistSheetsRefresh } from "@repo/services/integrations/sheets-credentials"
import { decryptCredentials } from "@repo/services/integrations/crypto"
import { GoogleSheetsClient } from "@repo/services/integrations/providers/google-sheets/client"
import { googleSheetsCredentialsSchema, googleSheetsConfigSchema } from "@repo/services/integrations/providers/google-sheets/schema"
import { logger } from "@repo/logger"
import {
  getConnectionsInput, getConnectionsOutput,
  disconnectInput,
  getFormIntegrationsInput, getFormIntegrationsOutput,
  updateGoogleSheetsConfigInput,

  getGoogleWorksheetsInput, getGoogleWorksheetsOutput,
  getGoogleSheetHeadersInput, getGoogleSheetHeadersOutput,
  createGoogleSpreadsheetInput, createGoogleSpreadsheetOutput,
  getDeliveryStatusInput, getDeliveryStatusOutput
} from "./model"

const TAGS = ["Integration"]
const getPath = generatePath("/integration")

async function getGoogleSheetsClient(connectionId: string, userId: string): Promise<GoogleSheetsClient> {
  const conn = await db.query.integrationConnectionsTable.findFirst({
    where: and(eq(integrationConnectionsTable.id, connectionId), eq(integrationConnectionsTable.userId, userId))
  })
  if (!conn) {
    throw new TRPCError({ code: "NOT_FOUND", message: "Connection not found" })
  }

  const credsRaw = await decryptCredentials(conn.encryptedCredentials)
  const creds = googleSheetsCredentialsSchema.parse(JSON.parse(credsRaw))

  return new GoogleSheetsClient(
    creds.accessToken,
    creds.refreshToken,
    creds.expiresAt,
    async (updated) => {
      try {
        await persistSheetsRefresh(conn, creds, updated);
      } catch {
        logger.error("Failed to persist refreshed Google credentials");
      }
    }
  )
}

export const integrationRouter = router({
  getConnections: authenticatedProcedure
    .input(getConnectionsInput)
    .output(getConnectionsOutput)
    .query(async ({ ctx }) => {
      const connections = await db.query.integrationConnectionsTable.findMany({
        where: eq(integrationConnectionsTable.userId, ctx.user.id),
      })
      return connections.map(c => ({
        id: c.id,
        provider: c.provider,
        accountId: c.accountId,
        accountName: c.accountName,
        createdAt: c.createdAt,
      }))
    }),

  disconnect: authenticatedProcedure
    .input(disconnectInput)
    .mutation(async ({ input, ctx }) => {
      const conn = await db.query.integrationConnectionsTable.findFirst({
        where: and(
          eq(integrationConnectionsTable.id, input.connectionId),
          eq(integrationConnectionsTable.userId, ctx.user.id)
        )
      })
      
      if (!conn) {
        throw new TRPCError({ code: "NOT_FOUND", message: "Connection not found" })
      }

      // Deactivate all form integrations using this connection before deleting
      await db.update(formIntegrationsTable)
        .set({ isActive: false, updatedAt: new Date() })
        .where(eq(formIntegrationsTable.connectionId, input.connectionId))

      // Attempt to revoke the Google token (best-effort, don't block on failure)
      try {
        const credsRaw = await decryptCredentials(conn.encryptedCredentials)
        const creds = JSON.parse(credsRaw)
        if (creds.accessToken) {
          await fetch(`https://oauth2.googleapis.com/revoke?token=${creds.accessToken}`, { method: 'POST' })
        }
      } catch {
        // Token revocation is best-effort — don't fail the disconnect
      }

      await db.delete(integrationConnectionsTable).where(eq(integrationConnectionsTable.id, input.connectionId))
      return { success: true }
    }),

  getFormIntegrations: authenticatedProcedure
    .input(getFormIntegrationsInput)
    .output(getFormIntegrationsOutput)
    .query(async ({ input, ctx }) => {
      // Verify form ownership
      const form = await db.query.formsTable.findFirst({
        where: and(eq(formsTable.id, input.formId), eq(formsTable.createdBy, ctx.user.id))
      })

      if (!form) {
        throw new TRPCError({ code: "NOT_FOUND", message: "Form not found" })
      }

      const integrations = await db.query.formIntegrationsTable.findMany({
        where: eq(formIntegrationsTable.formId, input.formId)
      })

      return integrations.map(i => ({
        id: i.id,
        connectionId: i.connectionId,
        provider: i.provider,
        config: i.config,
        isActive: i.isActive,
        createdAt: i.createdAt,
      }))
    }),

  updateGoogleSheetsConfig: authenticatedProcedure
    .input(updateGoogleSheetsConfigInput)
    .mutation(async ({ input, ctx }) => {
      // 1. Verify form ownership
      const form = await db.query.formsTable.findFirst({
        where: and(eq(formsTable.id, input.formId), eq(formsTable.createdBy, ctx.user.id))
      })

      if (!form) {
        throw new TRPCError({ code: "NOT_FOUND", message: "Form not found" })
      }

      // 2. Verify connectionId belongs to this user (prevents IDOR)
      const conn = await db.query.integrationConnectionsTable.findFirst({
        where: and(
          eq(integrationConnectionsTable.id, input.connectionId),
          eq(integrationConnectionsTable.userId, ctx.user.id)
        )
      })

      if (!conn) {
        throw new TRPCError({ code: "NOT_FOUND", message: "Connection not found" })
      }

      // 3. Validate config against the Google Sheets schema before saving
      let validatedConfig: unknown
      try {
        validatedConfig = googleSheetsConfigSchema.parse(input.config)
      } catch {
        throw new TRPCError({ code: "BAD_REQUEST", message: "Invalid Google Sheets configuration" })
      }

      const existing = await db.query.formIntegrationsTable.findFirst({
        where: and(eq(formIntegrationsTable.formId, input.formId), eq(formIntegrationsTable.provider, "google_sheets"))
      })

      if (existing) {
        await db.update(formIntegrationsTable)
          .set({
            connectionId: input.connectionId,
            config: validatedConfig,
            isActive: input.isActive,
            updatedAt: new Date()
          })
          .where(eq(formIntegrationsTable.id, existing.id))
      } else {
        await db.insert(formIntegrationsTable).values({
          formId: input.formId,
          connectionId: input.connectionId,
          provider: "google_sheets",
          config: validatedConfig,
          isActive: input.isActive,
        })
      }
      return { success: true }
    }),

  getGoogleWorksheets: authenticatedProcedure
    .input(getGoogleWorksheetsInput)
    .output(getGoogleWorksheetsOutput)
    .query(async ({ input, ctx }) => {
      const client = await getGoogleSheetsClient(input.connectionId, ctx.user.id)
      try {
        return await client.getWorksheets(input.spreadsheetId)
      } catch {
        throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Google Sheets request failed" })
      }
    }),

  getGoogleSheetHeaders: authenticatedProcedure
    .input(getGoogleSheetHeadersInput)
    .output(getGoogleSheetHeadersOutput)
    .query(async ({ input, ctx }) => {
      const client = await getGoogleSheetsClient(input.connectionId, ctx.user.id)
      try {
        return await client.getHeaders(input.spreadsheetId, input.sheetId)
      } catch {
        throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Google Sheets request failed" })
      }
    }),

  createGoogleSpreadsheet: authenticatedProcedure
    .input(createGoogleSpreadsheetInput)
    .output(createGoogleSpreadsheetOutput)
    .mutation(async ({ input, ctx }) => {
      const client = await getGoogleSheetsClient(input.connectionId, ctx.user.id)
      try {
        const result = await client.createSpreadsheet(input.title, input.headers)
        return result
      } catch {
        throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Google Sheets request failed" })
      }
    }),

  getDeliveryStatus: authenticatedProcedure
    .input(getDeliveryStatusInput)
    .output(getDeliveryStatusOutput)
    .query(async ({ input, ctx }) => {
      // 1. Verify form ownership
      const form = await db.query.formsTable.findFirst({
        where: and(eq(formsTable.id, input.formId), eq(formsTable.createdBy, ctx.user.id))
      })

      if (!form) {
        throw new TRPCError({ code: "NOT_FOUND", message: "Form not found" })
      }

      // 2. Find active google sheets integration for this form
      const integration = await db.query.formIntegrationsTable.findFirst({
        where: and(eq(formIntegrationsTable.formId, input.formId), eq(formIntegrationsTable.provider, "google_sheets"))
      })

      if (!integration) {
        return {
          total: 0,
          succeeded: 0,
          failed: 0,
          pending: 0,
          reauthRequired: 0,
          recentFailures: [] as Array<{
            id: string;
            submissionId: string;
            status: string;
            lastError: unknown;
            attemptCount: number;
            createdAt: Date | null;
          }>
        }
      }

      // 3. Aggregate delivery statuses via SQL GROUP BY
      const counts = await db
        .select({
          status: integrationDeliveriesTable.status,
          count: sql<number>`count(*)::int`,
        })
        .from(integrationDeliveriesTable)
        .where(eq(integrationDeliveriesTable.formIntegrationId, integration.id))
        .groupBy(integrationDeliveriesTable.status);

      const statusCounts = { succeeded: 0, failed: 0, pending: 0, reauthRequired: 0 };
      for (const row of counts) {
        if (row.status === 'SUCCEEDED') statusCounts.succeeded += row.count;
        if (row.status === 'FAILED') statusCounts.failed += row.count;
        if (row.status === 'PENDING' || row.status === 'PROCESSING') statusCounts.pending += row.count;
        if (row.status === 'REAUTH_REQUIRED') statusCounts.reauthRequired += row.count;
      }

      // 4. Get recent failures (up to 5) using SQL LIMIT
      const recentFailures = await db.query.integrationDeliveriesTable.findMany({
        where: and(
            eq(integrationDeliveriesTable.formIntegrationId, integration.id),
            inArray(integrationDeliveriesTable.status, ['FAILED', 'REAUTH_REQUIRED'])
        ),
        orderBy: (deliveries, { desc }) => [desc(deliveries.createdAt)],
        limit: 5
      });

      return {
        total: statusCounts.succeeded + statusCounts.failed + statusCounts.pending + statusCounts.reauthRequired,
        succeeded: statusCounts.succeeded,
        failed: statusCounts.failed,
        pending: statusCounts.pending,
        reauthRequired: statusCounts.reauthRequired,
        recentFailures: recentFailures.map(d => ({
          id: d.id,
          submissionId: d.formSubmissionId,
          status: d.status,
          lastError: d.lastError,
          attemptCount: d.attemptCount,
          createdAt: d.createdAt,
        }))
      }
    }),
})
