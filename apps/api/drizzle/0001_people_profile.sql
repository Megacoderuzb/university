ALTER TABLE "people" ADD COLUMN "phone" text;--> statement-breakpoint
ALTER TABLE "people" ADD COLUMN "bio" jsonb DEFAULT '{}'::jsonb NOT NULL;