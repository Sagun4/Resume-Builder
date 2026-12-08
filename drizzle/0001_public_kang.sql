ALTER TABLE "user_profiles" ADD COLUMN "role" text DEFAULT 'user' NOT NULL;--> statement-breakpoint
ALTER TABLE "user_profiles" ADD COLUMN "pro_request_status" text DEFAULT 'none' NOT NULL;--> statement-breakpoint
ALTER TABLE "user_profiles" ADD COLUMN "pro_request_note" text;--> statement-breakpoint
ALTER TABLE "user_profiles" ADD COLUMN "pro_requested_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "user_profiles" ADD COLUMN "pro_reviewed_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "user_profiles" ADD COLUMN "pro_reviewed_by" text;--> statement-breakpoint
ALTER TABLE "user_profiles" ADD COLUMN "pro_review_note" text;--> statement-breakpoint
CREATE INDEX "user_profiles_pro_request_idx" ON "user_profiles" USING btree ("pro_request_status","pro_requested_at");