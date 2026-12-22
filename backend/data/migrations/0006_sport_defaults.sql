ALTER TABLE "sports" ADD COLUMN "type" varchar(255) DEFAULT 'chaveamento' NOT NULL;--> statement-breakpoint
ALTER TABLE "sports" ADD COLUMN "default_minutes" integer DEFAULT 90 NOT NULL;--> statement-breakpoint
-- Type and duration move from each modality to its sport (the longest duration of its modalities wins).
UPDATE "sports" SET
	"type" = (SELECT CASE WHEN bool_or("type" = 'provas') THEN 'provas' ELSE 'chaveamento' END FROM "modalities" WHERE "modalities"."sport_id" = "sports"."id"),
	"default_minutes" = (SELECT max("default_minutes") FROM "modalities" WHERE "modalities"."sport_id" = "sports"."id")
WHERE EXISTS (SELECT 1 FROM "modalities" WHERE "modalities"."sport_id" = "sports"."id");--> statement-breakpoint
ALTER TABLE "modalities" DROP COLUMN "type";--> statement-breakpoint
ALTER TABLE "modalities" DROP COLUMN "default_minutes";
