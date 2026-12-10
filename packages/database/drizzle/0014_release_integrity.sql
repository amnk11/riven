ALTER TABLE form_submissions ADD COLUMN attempt_id uuid;
--> statement-breakpoint
CREATE UNIQUE INDEX form_submissions_attempt ON form_submissions(form_id, attempt_id);
--> statement-breakpoint
CREATE TABLE upload_intents (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 field_id uuid REFERENCES form_fields(id) ON DELETE SET NULL,
 form_id uuid REFERENCES forms(id) ON DELETE SET NULL,
 submission_id uuid REFERENCES form_submissions(id) ON DELETE SET NULL,
 claimed boolean NOT NULL DEFAULT false,
 uploading boolean NOT NULL DEFAULT false,
 remote_id text UNIQUE,
 metadata jsonb,
 created_at timestamptz NOT NULL DEFAULT now()
);
--> statement-breakpoint
CREATE INDEX upload_intents_field_time ON upload_intents(field_id, created_at);
--> statement-breakpoint
CREATE TABLE request_windows (
 bucket text PRIMARY KEY, hits integer NOT NULL, expires_at timestamptz NOT NULL
);
--> statement-breakpoint
CREATE INDEX request_windows_expiry ON request_windows(expires_at);
--> statement-breakpoint
INSERT INTO plans (id,name) VALUES ('free','Free') ON CONFLICT DO NOTHING;
