CREATE TABLE submission_ai_jobs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  form_id uuid NOT NULL REFERENCES forms(id) ON DELETE CASCADE,
  user_id text NOT NULL REFERENCES "user"(id) ON DELETE CASCADE,
  kind text NOT NULL CHECK (kind IN ('batch', 'digest')),
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'running', 'complete', 'failed')),
  analyzed integer NOT NULL DEFAULT 0,
  failures integer NOT NULL DEFAULT 0,
  available_at timestamptz NOT NULL DEFAULT now(),
  locked_until timestamptz,
  claim uuid,
  requested_at timestamptz NOT NULL DEFAULT now()
);
--> statement-breakpoint
CREATE UNIQUE INDEX submission_ai_jobs_active ON submission_ai_jobs(form_id,kind) WHERE status IN ('pending', 'running');
--> statement-breakpoint
CREATE INDEX submission_ai_jobs_schedule ON submission_ai_jobs(available_at) WHERE status IN ('pending', 'running');
