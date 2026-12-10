ALTER TABLE "form_fields" ADD COLUMN "visibility_rules" json;--> statement-breakpoint
ALTER TABLE "form_fields" ADD COLUMN "visibility_logic_operator" varchar(10) DEFAULT 'AND';