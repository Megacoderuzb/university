ALTER TYPE "public"."post_kind" ADD VALUE 'statement';--> statement-breakpoint
ALTER TABLE "pages" ADD COLUMN "image" text;--> statement-breakpoint
ALTER TABLE "pages" ADD COLUMN "edited_at" timestamp with time zone;--> statement-breakpoint
UPDATE "pages" SET "edited_at" = a."at" FROM (SELECT "entity_id", max("created_at") AS "at" FROM "audit_logs" WHERE "action" = 'page_updated' GROUP BY "entity_id") a WHERE a."entity_id" = "pages"."id"::text;
