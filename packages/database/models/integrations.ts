import {
  pgEnum,
  pgTable,
  uuid,
  text,
  timestamp,
  boolean,
  jsonb,
  index,
  unique,
  integer,
  varchar,
} from "drizzle-orm/pg-core";
import { user } from "./auth";
import { formsTable } from "./form";
import { formSubmissionTable } from "./form-submission";

export const integrationProviderEnum = pgEnum("integration_provider", ["google_sheets"]);
export const integrationDeliveryStatusEnum = pgEnum("integration_delivery_status", [
  "PENDING",
  "PROCESSING",
  "SUCCEEDED",
  "FAILED",
  "REAUTH_REQUIRED",
]);

export const integrationConnectionsTable = pgTable(
  "integration_connections",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    provider: integrationProviderEnum("provider").notNull(),
    accountId: text("account_id"),
    accountName: text("account_name"),
    encryptedCredentials: text("encrypted_credentials").notNull(),
    version: integer("version").default(1).notNull(),
    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").$onUpdate(() => new Date()),
  },
  (table) => ({
    userIdProviderAccountIdUnique: unique(
      "integration_connections_user_id_provider_account_id_unique",
    ).on(table.userId, table.provider, table.accountId),
  }),
);

export const formIntegrationsTable = pgTable(
  "form_integrations",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    formId: uuid("form_id")
      .notNull()
      .references(() => formsTable.id, { onDelete: "cascade" }),
    connectionId: uuid("connection_id").references(() => integrationConnectionsTable.id, {
      onDelete: "set null",
    }),
    provider: integrationProviderEnum("provider").notNull(),
    config: jsonb("config").$type<unknown>().notNull(),
    isActive: boolean("is_active").default(false).notNull(),
    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").$onUpdate(() => new Date()),
  },
  (table) => ({
    connectionIdIdx: index("form_integrations_connection_id_idx").on(table.connectionId),
    formIdProviderUnique: unique("form_integrations_form_id_provider_unique").on(
      table.formId,
      table.provider,
    ),
  }),
);

export const integrationDeliveriesTable = pgTable(
  "integration_deliveries",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    formSubmissionId: uuid("form_submission_id")
      .notNull()
      .references(() => formSubmissionTable.id, { onDelete: "cascade" }),
    formIntegrationId: uuid("form_integration_id")
      .notNull()
      .references(() => formIntegrationsTable.id, { onDelete: "cascade" }),
    status: integrationDeliveryStatusEnum("status").default("PENDING").notNull(),
    attemptCount: integer("attempt_count").default(0).notNull(),
    nextAttemptAt: timestamp("next_attempt_at"),
    lockedAt: timestamp("locked_at"),
    lockedBy: varchar("locked_by", { length: 100 }),
    lastError: jsonb("last_error").$type<unknown>(),
    providerResponse: jsonb("provider_response").$type<unknown>(),
    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").$onUpdate(() => new Date()),
  },
  (table) => ({
    statusNextAttemptAtIdx: index("integration_deliveries_status_next_attempt_at_idx").on(
      table.status,
      table.nextAttemptAt,
    ),
    formIntegrationIdIdx: index("integration_deliveries_form_integration_id_idx").on(
      table.formIntegrationId,
    ),
    // Prevent duplicate deliveries for the same submission+integration pair
    submissionIntegrationUnique: unique("integration_deliveries_submission_integration_unique").on(
      table.formSubmissionId,
      table.formIntegrationId,
    ),
  }),
);
