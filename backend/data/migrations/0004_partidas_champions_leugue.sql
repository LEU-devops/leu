CREATE UNLOGGED TABLE "partidas_champions_leugue" (
	"id" varchar(12) PRIMARY KEY NOT NULL,
	"chave_casa" varchar(32) NOT NULL,
	"chave_fora" varchar(32),
	"atletica_casa" varchar(12),
	"atletica_fora" varchar(12),
	"versao" integer DEFAULT 1 NOT NULL,
	"mesa" jsonb NOT NULL,
	"atualizada_em" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE INDEX "partidas_champions_leugue_paradas" ON "partidas_champions_leugue" USING btree ("atualizada_em");