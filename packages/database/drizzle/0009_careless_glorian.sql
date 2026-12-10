CREATE TABLE "form_insights_digest" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"form_id" uuid NOT NULL,
	"total_analyzed" integer DEFAULT 0 NOT NULL,
	"overall_sentiment" varchar(20) NOT NULL,
	"positive_percent" numeric(5, 2) DEFAULT '0',
	"neutral_percent" numeric(5, 2) DEFAULT '0',
	"negative_percent" numeric(5, 2) DEFAULT '0',
	"executive_summary" text NOT NULL,
	"key_themes" json,
	"top_requests" json,
	"pain_points" json,
	"recommended_actions" json,
	"generated_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp,
	CONSTRAINT "form_insights_digest_form_id_unique" UNIQUE("form_id")
);
--> statement-breakpoint
CREATE TABLE "form_submission_insights" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"submission_id" uuid NOT NULL,
	"form_id" uuid NOT NULL,
	"sentiment" varchar(20) NOT NULL,
	"sentiment_score" numeric(3, 2),
	"summary" text NOT NULL,
	"key_tags" json,
	"lead_score" integer,
	"is_spam" boolean DEFAULT false NOT NULL,
	"spam_reason" text,
	"created_at" timestamp DEFAULT now(),
	CONSTRAINT "submission_id_unique" UNIQUE("submission_id")
);
--> statement-breakpoint
ALTER TABLE "plans" ADD COLUMN "ai_monthly_analyses" integer DEFAULT 50 NOT NULL;--> statement-breakpoint
ALTER TABLE "user_plans" ADD COLUMN "analyses_used_this_period" integer DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE "form_insights_digest" ADD CONSTRAINT "form_insights_digest_form_id_forms_id_fk" FOREIGN KEY ("form_id") REFERENCES "public"."forms"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "form_submission_insights" ADD CONSTRAINT "form_submission_insights_submission_id_form_submissions_id_fk" FOREIGN KEY ("submission_id") REFERENCES "public"."form_submissions"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "form_submission_insights" ADD CONSTRAINT "form_submission_insights_form_id_forms_id_fk" FOREIGN KEY ("form_id") REFERENCES "public"."forms"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "form_insights_digest_form_id_idx" ON "form_insights_digest" USING btree ("form_id");--> statement-breakpoint
CREATE INDEX "form_submission_insights_form_id_idx" ON "form_submission_insights" USING btree ("form_id");