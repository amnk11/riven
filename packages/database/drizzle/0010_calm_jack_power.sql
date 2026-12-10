CREATE TYPE "public"."integration_delivery_status" AS ENUM('PENDING', 'PROCESSING', 'SUCCEEDED', 'FAILED', 'REAUTH_REQUIRED');--> statement-breakpoint
CREATE TYPE "public"."integration_provider" AS ENUM('google_sheets');--> statement-breakpoint
CREATE TABLE "form_integrations" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"form_id" uuid NOT NULL,
	"connection_id" uuid,
	"provider" "integration_provider" NOT NULL,
	"config" jsonb NOT NULL,
	"is_active" boolean DEFAULT false NOT NULL,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp,
	CONSTRAINT "form_integrations_form_id_provider_unique" UNIQUE("form_id","provider")
);
--> statement-breakpoint
CREATE TABLE "integration_connections" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" text NOT NULL,
	"provider" "integration_provider" NOT NULL,
	"account_id" text,
	"account_name" text,
	"encrypted_credentials" text NOT NULL,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp,
	CONSTRAINT "integration_connections_user_id_provider_account_id_unique" UNIQUE("user_id","provider","account_id")
);
--> statement-breakpoint
CREATE TABLE "integration_deliveries" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"form_submission_id" uuid NOT NULL,
	"form_integration_id" uuid NOT NULL,
	"status" "integration_delivery_status" DEFAULT 'PENDING' NOT NULL,
	"attempt_count" integer DEFAULT 0 NOT NULL,
	"next_attempt_at" timestamp,
	"locked_at" timestamp,
	"locked_by" varchar(100),
	"last_error" jsonb,
	"provider_response" jsonb,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp
);
--> statement-breakpoint
ALTER TABLE "form_integrations" ADD CONSTRAINT "form_integrations_form_id_forms_id_fk" FOREIGN KEY ("form_id") REFERENCES "public"."forms"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "form_integrations" ADD CONSTRAINT "form_integrations_connection_id_integration_connections_id_fk" FOREIGN KEY ("connection_id") REFERENCES "public"."integration_connections"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "integration_connections" ADD CONSTRAINT "integration_connections_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "integration_deliveries" ADD CONSTRAINT "integration_deliveries_form_submission_id_form_submissions_id_fk" FOREIGN KEY ("form_submission_id") REFERENCES "public"."form_submissions"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "integration_deliveries" ADD CONSTRAINT "integration_deliveries_form_integration_id_form_integrations_id_fk" FOREIGN KEY ("form_integration_id") REFERENCES "public"."form_integrations"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "form_integrations_form_id_idx" ON "form_integrations" USING btree ("form_id");--> statement-breakpoint
CREATE INDEX "form_integrations_connection_id_idx" ON "form_integrations" USING btree ("connection_id");--> statement-breakpoint
CREATE INDEX "integration_connections_user_id_idx" ON "integration_connections" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "integration_deliveries_status_next_attempt_at_idx" ON "integration_deliveries" USING btree ("status","next_attempt_at");--> statement-breakpoint
CREATE INDEX "integration_deliveries_form_submission_id_idx" ON "integration_deliveries" USING btree ("form_submission_id");--> statement-breakpoint
CREATE INDEX "integration_deliveries_form_integration_id_idx" ON "integration_deliveries" USING btree ("form_integration_id");