import express, { type Router } from "express";
import path from "node:path";
import { config } from "dotenv";
import { version } from "../package.json";

import authRoutes from "./modules/auth/routes";
import modalitiesRoutes from "./modules/modalities/routes";
import eventsRoutes from "./modules/events/routes";
import matchesRoutes from "./modules/matches/routes";
import organizationsRoutes from "./modules/organizations/routes";
import venuesRoutes from "./modules/venues/routes";
import timeSlotsRoutes from "./modules/time-slots/routes";
import standingsRoutes from "./modules/standings/routes";
import sportsTeamsRoutes from "./modules/sports-teams/routes";
import awardsRoutes from "./modules/awards/routes";
import usersRoutes from "./modules/users/routes";
import editionsRoutes, { cupsRouter } from "./modules/editions/routes";
import championsRoutes from "./modules/results/routes";
import participationsRoutes from "./modules/participations/routes";
import siteRoutes from "./modules/site/routes";
import contactsRoutes from "./modules/contacts/routes";
import dmClicksRoutes from "./modules/dm-clicks/routes";
import passwordResetRoutes from "./modules/password-reset/routes";
import botaoRoutes from "./modules/botao/routes";

import { errorMiddleware } from "./middlewares/error.middleware";
import { logMiddleware } from "./middlewares/log.middleware";
config({ quiet: true });

const app = express();

app.disable("x-powered-by");

// The API only answers data and images: the browser opens nothing of it as a page. Without CORS, because the site
// and the API have the same address (in development, through the proxy of Vite).
app.use((_req, res, next) => {
  res.set({
    "X-Content-Type-Options": "nosniff",
    "X-Frame-Options": "DENY",
    "Content-Security-Policy": "default-src 'none'; frame-ancestors 'none'",
  });
  next();
});

// Vercel routes /api/* to this service. The vercel.json transform should strip the prefix,
// but strip it here too so the app answers either way. Locally the Vite proxy already strips it.
app.use((req, _res, next) => {
  if (
    req.url === "/api" ||
    req.url.startsWith("/api/") ||
    req.url.startsWith("/api?")
  )
    req.url = req.url.slice("/api".length) || "/";
  next();
});

app.use(logMiddleware);

app.use(express.json());
app.use(
  "/uploads",
  (_req, res, next) => {
    res.locals.route = "/uploads/*";
    next();
  },
  express.static(path.resolve(process.cwd(), "public", "uploads")),
);

app.get("/", (_, res) => {
  res.send(`LEU v${version}`);
});

/** The routers and the address each one answers at. */
export const routes: [mount: string, router: Router][] = [
  ["/auth", authRoutes],
  ["/password-reset", passwordResetRoutes],
  ["/modalities", modalitiesRoutes],
  ["/modalities", eventsRoutes], // atletismo, natação: registrations and internal events
  ["/matches", matchesRoutes],
  ["/organizations", organizationsRoutes],
  ["/venues", venuesRoutes],
  ["/time-slots", timeSlotsRoutes],
  ["/standings", standingsRoutes],
  ["/sports-teams", sportsTeamsRoutes],
  ["/awards", awardsRoutes],
  ["/users", usersRoutes],
  ["/cups", cupsRouter],
  ["/copa-editions", editionsRoutes],
  ["/champions", championsRoutes],
  ["/participations", participationsRoutes],
  ["/botao", botaoRoutes], // the online button football
  ["", contactsRoutes], // POST /contato, GET /contatos
  ["", dmClicksRoutes], // POST and GET /cliques-dm
  ["", siteRoutes], // institutional site: /atleticas, /diretorias
];

for (const [mount, router] of routes)
  app.use(mount || "/", (_req, res, next) => {
    res.locals.mount = mount;
    next();
  }, router);

app.use((_req, res) => {
  res.status(404).json({ message: "Not found" });
});
app.use(errorMiddleware);

export default app;
