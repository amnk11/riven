import { and, db, eq } from "@repo/database";
import { integrationConnectionsTable } from "@repo/database/models/integrations";
import { encryptCredentials } from "./crypto";
import type { GoogleSheetsCredentials } from "./providers/google-sheets/schema";

type ConnectionVersion = Pick<typeof integrationConnectionsTable.$inferSelect, "id" | "userId" | "version">;
type Refresh = Pick<GoogleSheetsCredentials, "accessToken" | "expiresAt"> & { refreshToken?: string };

export async function persistSheetsRefresh(connection: ConnectionVersion, prior: GoogleSheetsCredentials, refresh: Refresh) {
  const encryptedCredentials = encryptCredentials(JSON.stringify({
    ...prior, ...refresh, refreshToken: refresh.refreshToken ?? prior.refreshToken,
  }));
  const saved = await db.update(integrationConnectionsTable)
    .set({ encryptedCredentials, version: connection.version + 1, updatedAt: new Date() })
    .where(and(
      eq(integrationConnectionsTable.id, connection.id),
      eq(integrationConnectionsTable.userId, connection.userId),
      eq(integrationConnectionsTable.provider, "google_sheets"),
      eq(integrationConnectionsTable.version, connection.version),
    )).returning({id: integrationConnectionsTable.id});
  return saved.length === 1;
}
