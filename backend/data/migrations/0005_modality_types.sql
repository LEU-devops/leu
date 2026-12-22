-- Modality types are now only "chaveamento" and "provas": the sport says which events (atletismo, natação...).
UPDATE "modalities" SET "type" = 'provas' WHERE "type" IN ('atletismo', 'natacao');--> statement-breakpoint
UPDATE "modalities" SET "type" = 'chaveamento' WHERE "type" NOT IN ('chaveamento', 'provas');
