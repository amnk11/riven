ALTER TABLE upload_intents ADD COLUMN original_field_id uuid;
--> statement-breakpoint
UPDATE upload_intents SET original_field_id = field_id WHERE field_id IS NOT NULL;
