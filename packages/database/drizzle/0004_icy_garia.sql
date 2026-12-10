ALTER TABLE "forms" ADD COLUMN "presentation_mode" varchar(30) DEFAULT 'classic' NOT NULL;--> statement-breakpoint
ALTER TABLE "forms" ADD COLUMN "theme" jsonb;