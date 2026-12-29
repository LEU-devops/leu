CREATE TABLE "cliques_dm" (
	"time" varchar(64) NOT NULL,
	"dia" date NOT NULL,
	"total" integer NOT NULL,
	CONSTRAINT "cliques_dm_time_dia_pk" PRIMARY KEY("time","dia")
);
