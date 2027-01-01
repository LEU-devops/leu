CREATE TABLE "organization_positions" (
	"id" serial PRIMARY KEY NOT NULL,
	"organization_id" integer NOT NULL,
	"user_email" varchar(255) NOT NULL,
	"role" varchar(255) NOT NULL,
	"director_area" varchar(255),
	"started_on" varchar(10) NOT NULL,
	"ended_on" varchar(10)
);
--> statement-breakpoint
CREATE TABLE "organizations" (
	"id" serial PRIMARY KEY NOT NULL,
	"kind" varchar(255) NOT NULL,
	"short_name" varchar(255) NOT NULL,
	"name" varchar(255) NOT NULL,
	"gradient" text DEFAULT 'linear-gradient(135deg, #1f2937 0%, #111827 100%)' NOT NULL,
	"accent_color" text,
	"logo_url" text,
	"banner_url" text,
	"about" text,
	"instagram" text,
	"website" text,
	"contact_email" text,
	"store_url" text,
	"site_code" varchar(12),
	"courses" text[] DEFAULT '{}'::text[] NOT NULL,
	"founded_year" integer,
	CONSTRAINT "organizations_short_name_unique" UNIQUE("short_name"),
	CONSTRAINT "organizations_name_unique" UNIQUE("name"),
	CONSTRAINT "organizations_site_code_unique" UNIQUE("site_code")
);
--> statement-breakpoint
CREATE TABLE "sports_team_stints" (
	"id" serial PRIMARY KEY NOT NULL,
	"team_id" integer NOT NULL,
	"user_email" varchar(255) NOT NULL,
	"role" varchar(255) NOT NULL,
	"started_on" varchar(10) NOT NULL,
	"ended_on" varchar(10)
);
--> statement-breakpoint
CREATE TABLE "sports_teams" (
	"id" serial PRIMARY KEY NOT NULL,
	"organization_id" integer NOT NULL,
	"name" varchar(255) NOT NULL,
	CONSTRAINT "sports_teams_organization_id_name_unique" UNIQUE("organization_id","name")
);
--> statement-breakpoint
CREATE TABLE "users" (
	"email" varchar(255) PRIMARY KEY NOT NULL,
	"password" varchar(255) NOT NULL,
	"nickname" varchar(255) NOT NULL,
	"full_name" text,
	"ra" text,
	"cpf" text,
	"profile_photo_url" text,
	"course" text,
	CONSTRAINT "users_ra_unique" UNIQUE("ra"),
	CONSTRAINT "users_cpf_unique" UNIQUE("cpf")
);
--> statement-breakpoint
CREATE TABLE "copa_editions" (
	"id" serial PRIMARY KEY NOT NULL,
	"cup_id" integer NOT NULL,
	"year" integer NOT NULL,
	"name" varchar(255),
	"is_current" boolean DEFAULT false NOT NULL,
	"finished" boolean DEFAULT false NOT NULL,
	CONSTRAINT "copa_editions_cup_id_year_unique" UNIQUE("cup_id","year")
);
--> statement-breakpoint
CREATE TABLE "cups" (
	"id" serial PRIMARY KEY NOT NULL,
	"name" varchar(255) NOT NULL,
	CONSTRAINT "cups_name_unique" UNIQUE("name")
);
--> statement-breakpoint
CREATE TABLE "edition_modalities" (
	"edition_id" integer NOT NULL,
	"modality_code" varchar(3) NOT NULL,
	CONSTRAINT "edition_modalities_edition_id_modality_code_pk" PRIMARY KEY("edition_id","modality_code")
);
--> statement-breakpoint
CREATE TABLE "edition_organizations" (
	"edition_id" integer NOT NULL,
	"organization_id" integer NOT NULL,
	"display_name" varchar(255) NOT NULL,
	"bonus_torcida" boolean DEFAULT false NOT NULL,
	"penalty_points" integer DEFAULT 0 NOT NULL,
	CONSTRAINT "edition_organizations_edition_id_organization_id_pk" PRIMARY KEY("edition_id","organization_id"),
	CONSTRAINT "edition_organizations_edition_id_display_name_unique" UNIQUE("edition_id","display_name")
);
--> statement-breakpoint
CREATE TABLE "edition_results" (
	"edition_id" integer NOT NULL,
	"organization_id" integer NOT NULL,
	"position" integer NOT NULL,
	"points" integer,
	CONSTRAINT "edition_results_edition_id_organization_id_pk" PRIMARY KEY("edition_id","organization_id")
);
--> statement-breakpoint
CREATE TABLE "event_results" (
	"event_id" integer NOT NULL,
	"team_id" integer NOT NULL,
	"position" integer NOT NULL,
	CONSTRAINT "event_results_event_id_position_pk" PRIMARY KEY("event_id","position")
);
--> statement-breakpoint
CREATE TABLE "events" (
	"id" serial PRIMARY KEY NOT NULL,
	"edition_id" integer NOT NULL,
	"modality_code" varchar(3) NOT NULL,
	"name" varchar(255) NOT NULL,
	"demonstrativa" boolean DEFAULT false NOT NULL,
	"revezamento" boolean DEFAULT false NOT NULL,
	"finished" boolean DEFAULT false NOT NULL,
	"sort_order" integer DEFAULT 0 NOT NULL,
	"scheduled_at" timestamp with time zone,
	"duration_minutes" integer,
	"venue_id" integer,
	CONSTRAINT "events_edition_id_modality_code_name_unique" UNIQUE("edition_id","modality_code","name")
);
--> statement-breakpoint
CREATE TABLE "matches" (
	"id" serial PRIMARY KEY NOT NULL,
	"edition_id" integer NOT NULL,
	"modality_code" varchar(3) NOT NULL,
	"stage" varchar(255) NOT NULL,
	"round" integer NOT NULL,
	"position" integer NOT NULL,
	"next_match_id" integer,
	"next_slot" varchar(255),
	"team_a_id" integer,
	"team_b_id" integer,
	"score_a" varchar(255),
	"score_b" varchar(255),
	"winner_id" integer,
	"walkover" boolean DEFAULT false NOT NULL,
	"status" varchar(255) DEFAULT 'scheduled' NOT NULL,
	"scheduled_at" timestamp with time zone,
	"duration_minutes" integer,
	"venue_id" integer,
	"redator_team_id" integer,
	"mesario_team_id" integer,
	CONSTRAINT "matches_edition_id_modality_code_round_position_unique" UNIQUE("edition_id","modality_code","round","position")
);
--> statement-breakpoint
CREATE TABLE "modalities" (
	"code" varchar(3) PRIMARY KEY NOT NULL,
	"name" varchar(255) NOT NULL,
	"sport_id" integer NOT NULL,
	"gender" varchar(255) NOT NULL,
	CONSTRAINT "modalities_sport_id_gender_unique" UNIQUE("sport_id","gender")
);
--> statement-breakpoint
CREATE TABLE "modality_results" (
	"edition_id" integer NOT NULL,
	"modality_code" varchar(3) NOT NULL,
	"organization_id" integer NOT NULL,
	"position" integer NOT NULL,
	CONSTRAINT "modality_results_edition_id_modality_code_organization_id_pk" PRIMARY KEY("edition_id","modality_code","organization_id")
);
--> statement-breakpoint
CREATE TABLE "registrations" (
	"edition_id" integer NOT NULL,
	"modality_code" varchar(3) NOT NULL,
	"team_id" integer NOT NULL,
	CONSTRAINT "registrations_edition_id_modality_code_team_id_pk" PRIMARY KEY("edition_id","modality_code","team_id")
);
--> statement-breakpoint
CREATE TABLE "sports" (
	"id" serial PRIMARY KEY NOT NULL,
	"name" varchar(255) NOT NULL,
	"type" varchar(255) DEFAULT 'chaveamento' NOT NULL,
	"default_minutes" integer DEFAULT 90 NOT NULL,
	CONSTRAINT "sports_name_unique" UNIQUE("name")
);
--> statement-breakpoint
CREATE TABLE "time_slots" (
	"id" serial PRIMARY KEY NOT NULL,
	"edition_id" integer NOT NULL,
	"starts_at" timestamp with time zone NOT NULL,
	CONSTRAINT "time_slots_edition_id_starts_at_unique" UNIQUE("edition_id","starts_at")
);
--> statement-breakpoint
CREATE TABLE "venue_sports" (
	"venue_id" integer NOT NULL,
	"sport_id" integer NOT NULL,
	CONSTRAINT "venue_sports_venue_id_sport_id_pk" PRIMARY KEY("venue_id","sport_id")
);
--> statement-breakpoint
CREATE TABLE "venues" (
	"id" serial PRIMARY KEY NOT NULL,
	"name" varchar(255) NOT NULL,
	"display_name" varchar(255) NOT NULL,
	"parent_id" integer,
	CONSTRAINT "venues_parent_id_name_unique" UNIQUE("parent_id","name")
);
--> statement-breakpoint
CREATE TABLE "award_recipients" (
	"award_id" integer NOT NULL,
	"user_email" varchar(255) NOT NULL,
	CONSTRAINT "award_recipients_award_id_user_email_pk" PRIMARY KEY("award_id","user_email")
);
--> statement-breakpoint
CREATE TABLE "awards" (
	"id" serial PRIMARY KEY NOT NULL,
	"organization_id" integer NOT NULL,
	"sports_team_id" integer,
	"participation_id" integer,
	"kind" varchar(255) NOT NULL,
	"title" varchar(255) NOT NULL,
	"placement" varchar(255),
	"competition" varchar(255),
	"year" integer NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "participation_athletes" (
	"participation_id" integer NOT NULL,
	"user_email" varchar(255) NOT NULL,
	CONSTRAINT "participation_athletes_participation_id_user_email_pk" PRIMARY KEY("participation_id","user_email")
);
--> statement-breakpoint
CREATE TABLE "participations" (
	"id" serial PRIMARY KEY NOT NULL,
	"kind" varchar(255) NOT NULL,
	"organization_id" integer NOT NULL,
	"sports_team_id" integer,
	"competition" varchar(255),
	"year" integer,
	"placement" integer,
	"edition_id" integer,
	"modality_code" varchar(3),
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "participations_edition_id_modality_code_organization_id_unique" UNIQUE("edition_id","modality_code","organization_id")
);
--> statement-breakpoint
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
CREATE TABLE "partidas_champions_leugue" (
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
ALTER TABLE "organization_positions" ADD CONSTRAINT "organization_positions_organization_id_organizations_id_fk" FOREIGN KEY ("organization_id") REFERENCES "public"."organizations"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "organization_positions" ADD CONSTRAINT "organization_positions_user_email_users_email_fk" FOREIGN KEY ("user_email") REFERENCES "public"."users"("email") ON DELETE cascade ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE "sports_team_stints" ADD CONSTRAINT "sports_team_stints_team_id_sports_teams_id_fk" FOREIGN KEY ("team_id") REFERENCES "public"."sports_teams"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "sports_team_stints" ADD CONSTRAINT "sports_team_stints_user_email_users_email_fk" FOREIGN KEY ("user_email") REFERENCES "public"."users"("email") ON DELETE cascade ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE "sports_teams" ADD CONSTRAINT "sports_teams_organization_id_organizations_id_fk" FOREIGN KEY ("organization_id") REFERENCES "public"."organizations"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "copa_editions" ADD CONSTRAINT "copa_editions_cup_id_cups_id_fk" FOREIGN KEY ("cup_id") REFERENCES "public"."cups"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "edition_modalities" ADD CONSTRAINT "edition_modalities_edition_id_copa_editions_id_fk" FOREIGN KEY ("edition_id") REFERENCES "public"."copa_editions"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "edition_modalities" ADD CONSTRAINT "edition_modalities_modality_code_modalities_code_fk" FOREIGN KEY ("modality_code") REFERENCES "public"."modalities"("code") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "edition_organizations" ADD CONSTRAINT "edition_organizations_edition_id_copa_editions_id_fk" FOREIGN KEY ("edition_id") REFERENCES "public"."copa_editions"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "edition_organizations" ADD CONSTRAINT "edition_organizations_organization_id_organizations_id_fk" FOREIGN KEY ("organization_id") REFERENCES "public"."organizations"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "edition_results" ADD CONSTRAINT "edition_results_edition_id_copa_editions_id_fk" FOREIGN KEY ("edition_id") REFERENCES "public"."copa_editions"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "edition_results" ADD CONSTRAINT "edition_results_organization_id_organizations_id_fk" FOREIGN KEY ("organization_id") REFERENCES "public"."organizations"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "event_results" ADD CONSTRAINT "event_results_event_id_events_id_fk" FOREIGN KEY ("event_id") REFERENCES "public"."events"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "event_results" ADD CONSTRAINT "event_results_team_id_organizations_id_fk" FOREIGN KEY ("team_id") REFERENCES "public"."organizations"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "events" ADD CONSTRAINT "events_edition_id_copa_editions_id_fk" FOREIGN KEY ("edition_id") REFERENCES "public"."copa_editions"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "events" ADD CONSTRAINT "events_modality_code_modalities_code_fk" FOREIGN KEY ("modality_code") REFERENCES "public"."modalities"("code") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "events" ADD CONSTRAINT "events_venue_id_venues_id_fk" FOREIGN KEY ("venue_id") REFERENCES "public"."venues"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "matches" ADD CONSTRAINT "matches_edition_id_copa_editions_id_fk" FOREIGN KEY ("edition_id") REFERENCES "public"."copa_editions"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "matches" ADD CONSTRAINT "matches_modality_code_modalities_code_fk" FOREIGN KEY ("modality_code") REFERENCES "public"."modalities"("code") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "matches" ADD CONSTRAINT "matches_next_match_id_matches_id_fk" FOREIGN KEY ("next_match_id") REFERENCES "public"."matches"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "matches" ADD CONSTRAINT "matches_team_a_id_organizations_id_fk" FOREIGN KEY ("team_a_id") REFERENCES "public"."organizations"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "matches" ADD CONSTRAINT "matches_team_b_id_organizations_id_fk" FOREIGN KEY ("team_b_id") REFERENCES "public"."organizations"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "matches" ADD CONSTRAINT "matches_winner_id_organizations_id_fk" FOREIGN KEY ("winner_id") REFERENCES "public"."organizations"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "matches" ADD CONSTRAINT "matches_venue_id_venues_id_fk" FOREIGN KEY ("venue_id") REFERENCES "public"."venues"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "matches" ADD CONSTRAINT "matches_redator_team_id_organizations_id_fk" FOREIGN KEY ("redator_team_id") REFERENCES "public"."organizations"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "matches" ADD CONSTRAINT "matches_mesario_team_id_organizations_id_fk" FOREIGN KEY ("mesario_team_id") REFERENCES "public"."organizations"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "modalities" ADD CONSTRAINT "modalities_sport_id_sports_id_fk" FOREIGN KEY ("sport_id") REFERENCES "public"."sports"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "modality_results" ADD CONSTRAINT "modality_results_edition_id_copa_editions_id_fk" FOREIGN KEY ("edition_id") REFERENCES "public"."copa_editions"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "modality_results" ADD CONSTRAINT "modality_results_modality_code_modalities_code_fk" FOREIGN KEY ("modality_code") REFERENCES "public"."modalities"("code") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "modality_results" ADD CONSTRAINT "modality_results_organization_id_organizations_id_fk" FOREIGN KEY ("organization_id") REFERENCES "public"."organizations"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "registrations" ADD CONSTRAINT "registrations_edition_id_copa_editions_id_fk" FOREIGN KEY ("edition_id") REFERENCES "public"."copa_editions"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "registrations" ADD CONSTRAINT "registrations_modality_code_modalities_code_fk" FOREIGN KEY ("modality_code") REFERENCES "public"."modalities"("code") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "registrations" ADD CONSTRAINT "registrations_team_id_organizations_id_fk" FOREIGN KEY ("team_id") REFERENCES "public"."organizations"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "time_slots" ADD CONSTRAINT "time_slots_edition_id_copa_editions_id_fk" FOREIGN KEY ("edition_id") REFERENCES "public"."copa_editions"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "venue_sports" ADD CONSTRAINT "venue_sports_venue_id_venues_id_fk" FOREIGN KEY ("venue_id") REFERENCES "public"."venues"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "venue_sports" ADD CONSTRAINT "venue_sports_sport_id_sports_id_fk" FOREIGN KEY ("sport_id") REFERENCES "public"."sports"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "venues" ADD CONSTRAINT "venues_parent_id_venues_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."venues"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "award_recipients" ADD CONSTRAINT "award_recipients_award_id_awards_id_fk" FOREIGN KEY ("award_id") REFERENCES "public"."awards"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "award_recipients" ADD CONSTRAINT "award_recipients_user_email_users_email_fk" FOREIGN KEY ("user_email") REFERENCES "public"."users"("email") ON DELETE cascade ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE "awards" ADD CONSTRAINT "awards_organization_id_organizations_id_fk" FOREIGN KEY ("organization_id") REFERENCES "public"."organizations"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "awards" ADD CONSTRAINT "awards_sports_team_id_sports_teams_id_fk" FOREIGN KEY ("sports_team_id") REFERENCES "public"."sports_teams"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "awards" ADD CONSTRAINT "awards_participation_id_participations_id_fk" FOREIGN KEY ("participation_id") REFERENCES "public"."participations"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "participation_athletes" ADD CONSTRAINT "participation_athletes_participation_id_participations_id_fk" FOREIGN KEY ("participation_id") REFERENCES "public"."participations"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "participation_athletes" ADD CONSTRAINT "participation_athletes_user_email_users_email_fk" FOREIGN KEY ("user_email") REFERENCES "public"."users"("email") ON DELETE cascade ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE "participations" ADD CONSTRAINT "participations_organization_id_organizations_id_fk" FOREIGN KEY ("organization_id") REFERENCES "public"."organizations"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "participations" ADD CONSTRAINT "participations_sports_team_id_sports_teams_id_fk" FOREIGN KEY ("sports_team_id") REFERENCES "public"."sports_teams"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "participations" ADD CONSTRAINT "participations_edition_id_copa_editions_id_fk" FOREIGN KEY ("edition_id") REFERENCES "public"."copa_editions"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "participations" ADD CONSTRAINT "participations_modality_code_modalities_code_fk" FOREIGN KEY ("modality_code") REFERENCES "public"."modalities"("code") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "organization_positions_user_email_index" ON "organization_positions" USING btree ("user_email");--> statement-breakpoint
CREATE UNIQUE INDEX "organization_positions_one_current" ON "organization_positions" USING btree ("organization_id","user_email") WHERE "organization_positions"."ended_on" is null;--> statement-breakpoint
CREATE UNIQUE INDEX "organizations_one_leu" ON "organizations" USING btree ("kind") WHERE "organizations"."kind" = 'leu';--> statement-breakpoint
CREATE INDEX "sports_team_stints_user_email_index" ON "sports_team_stints" USING btree ("user_email");--> statement-breakpoint
CREATE UNIQUE INDEX "sports_team_stints_one_current" ON "sports_team_stints" USING btree ("team_id","user_email","role") WHERE "sports_team_stints"."ended_on" is null;--> statement-breakpoint
CREATE INDEX "contatos_ip_recente" ON "contatos" USING btree ("ip_hash","criado_em");--> statement-breakpoint
CREATE INDEX "partidas_champions_leugue_paradas" ON "partidas_champions_leugue" USING btree ("atualizada_em");