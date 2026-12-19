ALTER TABLE "organizations" ADD COLUMN "kind" varchar(255);--> statement-breakpoint
-- Until now the table only had the LEU and its AAAs.
UPDATE "organizations" SET "kind" = CASE WHEN "short_name" = 'LEU' THEN 'leu' ELSE 'atletica' END;--> statement-breakpoint
ALTER TABLE "organizations" ALTER COLUMN "kind" SET NOT NULL;--> statement-breakpoint
CREATE UNIQUE INDEX "organizations_one_leu" ON "organizations" USING btree ("kind") WHERE "organizations"."kind" = 'leu';
