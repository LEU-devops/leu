CREATE TABLE "sports" (
	"id" serial PRIMARY KEY NOT NULL,
	"name" varchar(255) NOT NULL,
	CONSTRAINT "sports_name_unique" UNIQUE("name")
);
--> statement-breakpoint
CREATE TABLE "venue_sports" (
	"venue_id" integer NOT NULL,
	"sport_id" integer NOT NULL,
	CONSTRAINT "venue_sports_venue_id_sport_id_pk" PRIMARY KEY("venue_id","sport_id")
);
--> statement-breakpoint
ALTER TABLE "modalities" ADD COLUMN "sport_id" integer;--> statement-breakpoint
ALTER TABLE "modalities" ADD COLUMN "gender" varchar(255);--> statement-breakpoint
ALTER TABLE "modalities" ADD COLUMN "default_minutes" integer DEFAULT 90 NOT NULL;--> statement-breakpoint
ALTER TABLE "venues" ADD COLUMN "display_name" varchar(255);--> statement-breakpoint
-- Existing modalities: the sport and the gender come from the name ("Vôlei Masculino"); no gender = absoluto.
INSERT INTO "sports" ("name")
	SELECT DISTINCT regexp_replace("name", '\s+(Masculino|Feminino|Absoluto)$', '') FROM "modalities";--> statement-breakpoint
UPDATE "modalities" SET
	"sport_id" = (SELECT "id" FROM "sports" WHERE "sports"."name" = regexp_replace("modalities"."name", '\s+(Masculino|Feminino|Absoluto)$', '')),
	"gender" = coalesce(lower(substring("name" from '\s(Masculino|Feminino|Absoluto)$')), 'absoluto'),
	"default_minutes" = CASE WHEN "type" IN ('atletismo', 'natacao') THEN 30 ELSE 90 END;--> statement-breakpoint
-- Names are always "<sport> <gender>", as the app writes them.
UPDATE "modalities" SET "name" = (SELECT "name" FROM "sports" WHERE "sports"."id" = "modalities"."sport_id") || ' ' || initcap("gender");--> statement-breakpoint
-- Existing venues show as "<parent> <name>" from the third level down ("FEF > Vôlei > Q1" → "Vôlei Q1"), else by their name.
UPDATE "venues" SET "display_name" = coalesce((SELECT "parent"."name" || ' ' || "venues"."name" FROM "venues" "parent" WHERE "parent"."id" = "venues"."parent_id" AND "parent"."parent_id" IS NOT NULL), "name");--> statement-breakpoint
-- Each venue is offered for the sports already scheduled there.
INSERT INTO "venue_sports" ("venue_id", "sport_id")
	SELECT DISTINCT "used"."venue_id", "modalities"."sport_id" FROM (
		SELECT "venue_id", "modality_code" FROM "matches" WHERE "venue_id" IS NOT NULL
		UNION SELECT "venue_id", "modality_code" FROM "events" WHERE "venue_id" IS NOT NULL
	) "used" JOIN "modalities" ON "modalities"."code" = "used"."modality_code";--> statement-breakpoint
ALTER TABLE "modalities" ALTER COLUMN "sport_id" SET NOT NULL;--> statement-breakpoint
ALTER TABLE "modalities" ALTER COLUMN "gender" SET NOT NULL;--> statement-breakpoint
ALTER TABLE "venues" ALTER COLUMN "display_name" SET NOT NULL;--> statement-breakpoint
ALTER TABLE "venue_sports" ADD CONSTRAINT "venue_sports_venue_id_venues_id_fk" FOREIGN KEY ("venue_id") REFERENCES "public"."venues"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "venue_sports" ADD CONSTRAINT "venue_sports_sport_id_sports_id_fk" FOREIGN KEY ("sport_id") REFERENCES "public"."sports"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "modalities" ADD CONSTRAINT "modalities_sport_id_sports_id_fk" FOREIGN KEY ("sport_id") REFERENCES "public"."sports"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "copa_editions" DROP COLUMN "match_minutes";--> statement-breakpoint
ALTER TABLE "copa_editions" DROP COLUMN "event_minutes";--> statement-breakpoint
ALTER TABLE "modalities" ADD CONSTRAINT "modalities_sport_id_gender_unique" UNIQUE("sport_id","gender");
