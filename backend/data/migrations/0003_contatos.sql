CREATE TABLE "contatos" (
	"id" serial PRIMARY KEY NOT NULL,
	"assunto" varchar(32) NOT NULL,
	"origem" varchar(32) NOT NULL,
	"nome" varchar(255) NOT NULL,
	"email" varchar(255) NOT NULL,
	"telefone" varchar(64),
	"empresa" varchar(255),
	"cargo" varchar(255),
	"instituicao" varchar(255),
	"curso" varchar(255),
	"atletica" varchar(255),
	"interesses" text[] DEFAULT '{}'::text[] NOT NULL,
	"mensagem" text NOT NULL,
	"consentimento" boolean NOT NULL,
	"consentimento_em" timestamp with time zone NOT NULL,
	"status" varchar(16) DEFAULT 'novo' NOT NULL,
	"criado_em" timestamp with time zone DEFAULT now() NOT NULL,
	"ip_hash" varchar(64)
);
--> statement-breakpoint
CREATE INDEX "contatos_ip_recente" ON "contatos" USING btree ("ip_hash","criado_em");