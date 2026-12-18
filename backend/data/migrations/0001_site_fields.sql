ALTER TABLE "organizations" ADD COLUMN "site_code" varchar(12);--> statement-breakpoint
ALTER TABLE "organizations" ADD COLUMN "courses" text[] DEFAULT '{}'::text[] NOT NULL;--> statement-breakpoint
ALTER TABLE "organizations" ADD COLUMN "founded_year" integer;--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN "course" text;--> statement-breakpoint
ALTER TABLE "organizations" ADD CONSTRAINT "organizations_site_code_unique" UNIQUE("site_code");