import { and, db, eq } from "@repo/database";
import { integrationDeliveriesTable, formIntegrationsTable, integrationConnectionsTable } from "@repo/database/models/integrations";
import { formSubmissionTable } from "@repo/database/models/form-submission";
import { formsTable } from "@repo/database/models/form";
import { formFieldTable } from "@repo/database/models/form-field";
import { getProvider } from "./providers/registry";
import { googleSheetsCredentialsSchema } from "./providers/google-sheets/schema";
import { decryptCredentials } from "./crypto";
import { persistSheetsRefresh } from "./sheets-credentials";
import { logger } from "@repo/logger";

export async function deliveryWorkerHandler(deliveryId: string, claim: string) {
  const owned = and(
    eq(integrationDeliveriesTable.id, deliveryId),
    eq(integrationDeliveriesTable.status, "PROCESSING"),
    eq(integrationDeliveriesTable.lockedBy, claim),
  );
  const delivery = await db.query.integrationDeliveriesTable.findFirst({ where: owned });
  if (!delivery) return;

  async function fail(reason: string) {
    await db.update(integrationDeliveriesTable)
      .set({ status: "FAILED", lastError: reason, lockedBy: null, lockedAt: null })
      .where(owned);
  }
  const integration = await db.query.formIntegrationsTable.findFirst({
    where: eq(formIntegrationsTable.id, delivery.formIntegrationId),
  });
  if (!integration?.isActive || !integration.connectionId) return fail("Integration inactive or disconnected");

  const [form, submission, fields] = await Promise.all([
    db.query.formsTable.findFirst({ where: eq(formsTable.id, integration.formId) }),
    db.query.formSubmissionTable.findFirst({
      where: and(eq(formSubmissionTable.id, delivery.formSubmissionId), eq(formSubmissionTable.formId, integration.formId)),
    }),
    db.query.formFieldTable.findMany({ where: eq(formFieldTable.formId, integration.formId) }),
  ]);
  if (!form?.createdBy || !submission) return fail("Form or submission unavailable");

  const connection = await db.query.integrationConnectionsTable.findFirst({
    where: and(eq(integrationConnectionsTable.id, integration.connectionId), eq(integrationConnectionsTable.userId, form.createdBy)),
  });
  if (!connection) return fail("Connection not found");
  const provider = getProvider(integration.provider);
  let config: unknown;
  let credentials: ReturnType<typeof googleSheetsCredentialsSchema.parse>;
  try {
    config = provider.validateConfig(integration.config);
    credentials = googleSheetsCredentialsSchema.parse(JSON.parse(decryptCredentials(connection.encryptedCredentials)));
  } catch {
    return fail("Invalid integration configuration or credentials");
  }

  const fieldMap = new Map(fields.map(field => [field.id, field]));
  const result = await provider.executeDelivery({
    submissionId: submission.id,
    formId: form.id,
    formTitle: form.title,
    submittedAt: submission.createdAt ?? new Date(),
    values: (submission.values ?? []).flatMap(answer => {
      const field = fieldMap.get(answer.formFieldId);
      if (field?.type === "PASSWORD") return [];
      return [{
        formFieldId: answer.formFieldId,
        label: field?.label ?? "Unknown Field",
        labelKey: field?.labelKey ?? "unknown",
        type: field?.type ?? "UNKNOWN",
        value: answer.value,
      }];
    }),
  }, config, credentials, async updated => {
    try {
      await persistSheetsRefresh(connection, credentials, updated);
    } catch {
      logger.error("Failed to persist refreshed Sheets credentials");
    }
  });
  const retry = !result.success && result.errorType === "RETRYABLE" && delivery.attemptCount < 6;
  await db.update(integrationDeliveriesTable).set({
    status: result.success ? "SUCCEEDED" : retry ? "PENDING" : result.errorType === "REAUTH_REQUIRED" ? "REAUTH_REQUIRED" : "FAILED",
    nextAttemptAt: retry ? new Date(Date.now() + 60000 * 2 ** delivery.attemptCount) : null,
    lastError: result.success ? null : result.errorType,
    lockedBy: null,
    lockedAt: null,
    updatedAt: new Date(),
  }).where(owned);
}
