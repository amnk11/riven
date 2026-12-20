-- Migration 0014 already creates the submission attempt column and index.
ALTER TABLE "form_submissions" ADD COLUMN IF NOT EXISTS "attempt_id" uuid;
--> statement-breakpoint
CREATE UNIQUE INDEX IF NOT EXISTS "form_submissions_attempt" ON "form_submissions" USING btree ("form_id","attempt_id");
