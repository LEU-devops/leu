import { Request, Response, Router } from "express";
import { resolveEditionId } from "../editions/controller";
import { listScheduledEvents } from "../events/controller";
import { listMatches } from "./controller";

const router = Router();

/** Public list of every match across the modalities of `?edition=<id>` (default: current), used by the schedule table. */
router.get("/", async (req: Request, res: Response) => {
    res.json(await listMatches(await resolveEditionId(req.query.edition)));
});

/** Public list of every event ("prova") of atletismo and natação in `?edition=<id>`, also shown in the schedule table. */
router.get("/events", async (req: Request, res: Response) => {
    res.json(await listScheduledEvents(await resolveEditionId(req.query.edition)));
});

export default router;
