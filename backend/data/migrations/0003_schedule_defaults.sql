ALTER TABLE "time_slots" DROP CONSTRAINT "time_slots_starts_at_unique";--> statement-breakpoint
ALTER TABLE "copa_editions" ADD COLUMN "match_minutes" integer DEFAULT 90 NOT NULL;--> statement-breakpoint
ALTER TABLE "copa_editions" ADD COLUMN "event_minutes" integer DEFAULT 30 NOT NULL;--> statement-breakpoint
ALTER TABLE "events" ADD COLUMN "scheduled_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "events" ADD COLUMN "duration_minutes" integer;--> statement-breakpoint
ALTER TABLE "events" ADD COLUMN "venue_id" integer;--> statement-breakpoint
ALTER TABLE "matches" ADD COLUMN "duration_minutes" integer;--> statement-breakpoint
ALTER TABLE "events" ADD CONSTRAINT "events_venue_id_venues_id_fk" FOREIGN KEY ("venue_id") REFERENCES "public"."venues"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "time_slots" ADD CONSTRAINT "time_slots_edition_id_starts_at_unique" UNIQUE("edition_id","starts_at");