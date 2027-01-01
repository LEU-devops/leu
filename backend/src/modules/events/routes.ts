import { NextFunction, Request, Response, Router } from "express";
import { authMiddleware } from "../../middlewares/auth.middleware";
import { requireCopasManager } from "../../middlewares/permission.middleware";
import {
    ConflictError,
    createEvent,
    deleteEvent,
    getEventsView,
    NotFoundError,
    setEventResults,
    setEventSchedule,
    setRegistrations,
    updateEvent,
    ValidationError,
} from "./controller";
import { resolveEditionId } from "../editions/controller";
import type { ModalityRef } from "../../types/competition";

/**
 * Events modalities (atletismo, natação), mounted next to the modalities router under /modalities.
 * Every route takes `?edition=` (default: the current edition). Every mutation responds with the
 * whole events view of the modality.
 */
const router = Router();

const canManage = [authMiddleware, requireCopasManager];

/** The modality of the URL in `?edition=<id>` (default: the current edition). */
async function ref(req: Request): Promise<ModalityRef> {
    return { editionId: await resolveEditionId(req.query.edition), code: String(req.params.code).toUpperCase() };
}

function eventId(req: Request): number {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0)
        throw new ValidationError("event id must be a positive integer");
    return id;
}

/** Public: registered teams, events with results, and the internal standings of the modality. */
router.get("/:code/events", async (req: Request, res: Response) => {
    res.json(await getEventsView(await ref(req)));
});

/** Body: { "teamIds": [1, 2, 3] }. Replaces the registered teams; a team with results cannot be removed. */
router.put("/:code/registrations", ...canManage, async (req: Request, res: Response) => {
    res.json(await setRegistrations(await ref(req), req.body ?? {}));
});

/** Body: { "name": "100m rasos", "demonstrativa"?: boolean, "revezamento"?: boolean, "desempate"?: boolean } (all default to false). */
router.post("/:code/events", ...canManage, async (req: Request, res: Response) => {
    res.status(201).json(await createEvent(await ref(req), req.body ?? {}));
});

/** Body: { "name"?, "demonstrativa"?, "revezamento"?, "desempate"?, "finished"? }. Fields left out keep their value; at most one event is the "desempate". */
router.put("/:code/events/:id", ...canManage, async (req: Request, res: Response) => {
    res.json(await updateEvent(await ref(req), eventId(req), req.body ?? {}));
});

/** Body: { "scheduledAt": ISO | null, "durationMinutes": 30 | null (null = the modality's default), "venueId": 3 | null }. */
router.put("/:code/events/:id/schedule", ...canManage, async (req: Request, res: Response) => {
    res.json(await setEventSchedule(await ref(req), eventId(req), req.body ?? {}));
});

/** Deletes the event and its results. */
router.delete("/:code/events/:id", ...canManage, async (req: Request, res: Response) => {
    res.json(await deleteEvent(await ref(req), eventId(req)));
});

/** Body: { "positions": [teamId | null, ...] }, index 0 = first place over every athlete; a team may appear twice (once in a relay). Replaces every result of the event. */
router.put("/:code/events/:id/results", ...canManage, async (req: Request, res: Response) => {
    res.json(await setEventResults(await ref(req), eventId(req), req.body ?? {}));
});

// Translate the controller errors of this module into HTTP statuses.
router.use((err: Error, _req: Request, res: Response, next: NextFunction) => {
    if (err instanceof ValidationError)
        return res.status(400).json({ message: err.message });
    if (err instanceof ConflictError)
        return res.status(409).json({ message: err.message });
    if (err instanceof NotFoundError)
        return res.status(404).json({ message: err.message });
    next(err);
});

export default router;
