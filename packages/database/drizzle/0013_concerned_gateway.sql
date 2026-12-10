DROP INDEX "form_fields_form_id_idx";--> statement-breakpoint
DROP INDEX "form_insights_digest_form_id_idx";--> statement-breakpoint
DROP INDEX "form_integrations_form_id_idx";--> statement-breakpoint
DROP INDEX "integration_connections_user_id_idx";--> statement-breakpoint
DROP INDEX "integration_deliveries_form_submission_id_idx";--> statement-breakpoint
CREATE INDEX "form_submissions_form_id_created_at_idx" ON "form_submissions" USING btree ("form_id","created_at");