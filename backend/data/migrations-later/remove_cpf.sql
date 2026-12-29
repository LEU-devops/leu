-- Not applied by `npm run migrate`: this folder is outside data/migrations on purpose.
-- It deletes data, so it only runs after the version of the site that no longer uses the column is published,
-- and with a copy of the database made just before. To apply it then:
--   1. npm run migrate:generate -- --custom --name remove_cpf
--   2. move the two commands below to the file it creates, and delete this one
--   3. npm run migrate
ALTER TABLE "users" DROP CONSTRAINT "users_cpf_unique";--> statement-breakpoint
ALTER TABLE "users" DROP COLUMN "cpf";
