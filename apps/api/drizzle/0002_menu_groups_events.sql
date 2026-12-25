ALTER TABLE "posts" ADD COLUMN "event_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "posts" ADD COLUMN "featured" boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE "sections" ADD COLUMN "parent_key" text;--> statement-breakpoint
ALTER TABLE "sections" ADD COLUMN "hidden" boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE "sections" ADD CONSTRAINT "sections_parent_key_sections_key_fk" FOREIGN KEY ("parent_key") REFERENCES "public"."sections"("key") ON DELETE set null ON UPDATE no action;