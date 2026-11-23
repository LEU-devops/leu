import { NextFunction, Request, Response, Router } from "express";
import { authMiddleware, optionalAuthMiddleware } from "../../middlewares/auth.middleware";
import { ConflictError, ForbiddenError, NotFoundError, ValidationError } from "../organizations/controller";
import {
    calendarFeed,
    connectEvents,
    createCalendarEvent,
    createSalesEvents,
    deleteCalendarEvent,
    disconnectEvents,
    getCalendarEvent,
    getFeedToken,
    invitePartner,
    listCalendarEvents,
    listInvitations,
    listOwnerOptions,
    removePartner,
    resetOccurrence,
    respondInvitation,
    searchCalendarEvents,
    setCalendarFavorite,
    updateCalendarEvent,
    updateOccurrence,
} from "./controller";
import { TimingError } from "./timing";

const router = Router();

function parseId(raw: unknown): number {
    const id = Number(raw);
    if (!Number.isInteger(id) || id <= 0)
        throw new ValidationError("id must be a positive integer");
    return id;
}

/**
 * Public (what each viewer sees depends on who they are; anonymous visitors see public events).
 * Query: `from`, `to` ("YYYY-MM-DD", inclusive), optional `organization_ids`, `team_ids`, `types`
 * (comma-separated) and `scope` ("all" | "mine").
 */
router.get("/events", optionalAuthMiddleware, async (req: Request, res: Response) => {
    res.json(await listCalendarEvents(req.user?.email, req.query));
});

/** Public: events whose title contains `q` that the viewer can see (series, not occurrences). `except` leaves one out. */
router.get("/events/search", optionalAuthMiddleware, async (req: Request, res: Response) => {
    const except = req.query.except === undefined ? undefined : parseId(req.query.except);
    res.json(await searchCalendarEvents(req.user?.email, req.query.q, except));
});

/** Public, if the viewer may see the event (404 otherwise). `?occurrence=YYYY-MM-DD`: that occurrence of a series. */
router.get("/events/:id", optionalAuthMiddleware, async (req: Request, res: Response) => {
    const occurrence = typeof req.query.occurrence === "string" ? req.query.occurrence : undefined;
    res.json(await getCalendarEvent(req.user?.email, parseId(req.params.id), occurrence));
});

/** Login. Organizations and teams the user can create events for; `?all=true`: every one (partners to invite). */
router.get("/owners", authMiddleware, async (req: Request, res: Response) => {
    res.json(await listOwnerOptions(req.user!.email, req.query.all === "true"));
});

/** Login. Pending partnership invitations to the organizations and teams the user manages. */
router.get("/invitations", authMiddleware, async (req: Request, res: Response) => {
    res.json(await listInvitations(req.user!.email));
});

/**
 * Board of the owner (or its DMs, for a team) and the LEU presidency. Body: `{ owner: { organization_id } | { sports_team_id },
 * title, description?, type, all_day?, starts_at?, ends_at?, start_date?, end_date?, location?, link_url?, audiences?,
 * recurrence?: { weekdays, interval?, until?, count? }, partners?: [{ organization_id } | { sports_team_id }] }`.
 * Partners are invited (accepted right away when the creator also manages them).
 */
router.post("/events", authMiddleware, async (req: Request, res: Response) => {
    res.status(201).json(await createCalendarEvent(req.user!.email, req.body ?? {}));
});

/**
 * Managers of the event. Body: same fields as the creation (no `owner`), plus `status` ("publicado" | "cancelado").
 * For a series, changing the timing or the recurrence drops the changes to single occurrences.
 */
router.put("/events/:id", authMiddleware, async (req: Request, res: Response) => {
    res.json(await updateCalendarEvent(req.user!.email, parseId(req.params.id), req.body ?? {}));
});

/** Managers of the event. */
router.delete("/events/:id", authMiddleware, async (req: Request, res: Response) => {
    await deleteCalendarEvent(req.user!.email, parseId(req.params.id));
    res.sendStatus(204);
});

/** Login, for an event the user can see: pins it to "Meu calendário". */
router.put("/events/:id/favorite", authMiddleware, async (req: Request, res: Response) => {
    res.json(await setCalendarFavorite(req.user!.email, parseId(req.params.id), true));
});

router.delete("/events/:id/favorite", authMiddleware, async (req: Request, res: Response) => {
    res.json(await setCalendarFavorite(req.user!.email, parseId(req.params.id), false));
});

/**
 * Managers of the event: changes one occurrence of a series (the day it would happen on). Body: `{ status?: null |
 * "cancelado" | "excluido", starts_at?, ends_at? | start_date?, end_date?, location? }`. 204 when removed.
 */
router.put("/events/:id/occurrences/:date", authMiddleware, async (req: Request, res: Response) => {
    const occurrence = await updateOccurrence(req.user!.email, parseId(req.params.id), String(req.params.date), req.body ?? {});
    if (occurrence === null) res.sendStatus(204);
    else res.json(occurrence);
});

/** Managers of the event: the occurrence goes back to how the series has it. */
router.delete("/events/:id/occurrences/:date", authMiddleware, async (req: Request, res: Response) => {
    res.json(await resetOccurrence(req.user!.email, parseId(req.params.id), String(req.params.date)));
});

// --- PARTNERSHIPS --- (owners are addressed as `/:kind/:ownerId`, kind = "organization" | "team")

/** Managers of the event. Body: `{ organization_id } | { sports_team_id }`. */
router.post("/events/:id/owners", authMiddleware, async (req: Request, res: Response) => {
    res.status(201).json(await invitePartner(req.user!.email, parseId(req.params.id), req.body ?? {}));
});

/** Managers of the invited party. Body: `{ accept: boolean }`. 204 when declined and no longer visible. */
router.post("/events/:id/owners/:kind/:ownerId/respond", authMiddleware, async (req: Request, res: Response) => {
    const event = await respondInvitation(req.user!.email, parseId(req.params.id), String(req.params.kind), parseId(req.params.ownerId), req.body?.accept);
    if (event === null) res.sendStatus(204);
    else res.json(event);
});

/**
 * A partner leaves (its managers; never the last owner), or an invitation is withdrawn (the event's
 * managers) or dropped (the invited party's). 204 when the user can no longer see the event.
 */
router.delete("/events/:id/owners/:kind/:ownerId", authMiddleware, async (req: Request, res: Response) => {
    const event = await removePartner(req.user!.email, parseId(req.params.id), String(req.params.kind), parseId(req.params.ownerId));
    if (event === null) res.sendStatus(204);
    else res.json(event);
});

// --- CONNECTIONS ---

/** Managers of the event, to another event they can see. Body: `{ event_id }`. */
router.post("/events/:id/links", authMiddleware, async (req: Request, res: Response) => {
    res.status(201).json(await connectEvents(req.user!.email, parseId(req.params.id), req.body?.event_id));
});

/** Managers of either event. */
router.delete("/events/:id/links/:otherId", authMiddleware, async (req: Request, res: Response) => {
    res.json(await disconnectEvents(req.user!.email, parseId(req.params.id), parseId(req.params.otherId)));
});

// --- SALES SHORTCUT ---

/**
 * Managers of the event: creates its sales opening (and closing), connected to it, with its owners and
 * audiences. Body: `{ opens_at, closes_at?, link_url? }` (ISO 8601 with a time zone). Returns the event.
 */
router.post("/events/:id/sales", authMiddleware, async (req: Request, res: Response) => {
    res.status(201).json(await createSalesEvents(req.user!.email, parseId(req.params.id), req.body ?? {}));
});

// --- PERSONAL FEED (.ics) ---

/** Login. The user's feed token (created on first use). */
router.get("/feed", authMiddleware, async (req: Request, res: Response) => {
    res.json(await getFeedToken(req.user!.email));
});

/** Login. Replaces the token: the old feed URL stops working. */
router.post("/feed/renew", authMiddleware, async (req: Request, res: Response) => {
    res.json(await getFeedToken(req.user!.email, true));
});

/**
 * Public, the token is the credential (calendar apps do not log in): `/feed/<token>.ics` serves the
 * token owner's "Meu calendário" as iCalendar.
 */
router.get("/feed/:file", async (req: Request, res: Response) => {
    const token = String(req.params.file).replace(/\.ics$/, "");
    // Behind the Vite proxy or Vercel, the site's host comes in the forwarded headers.
    const host = req.get("x-forwarded-host") ?? req.get("host");
    const protocol = req.get("x-forwarded-proto")?.split(",")[0] ?? req.protocol;
    const ics = await calendarFeed(token, `${protocol}://${host}`);
    res.set({
        "Content-Type": "text/calendar; charset=utf-8",
        "Content-Disposition": 'inline; filename="leu.ics"',
        "Cache-Control": "private, max-age=300",
    });
    res.send(ics);
});

router.use((err: Error, _req: Request, res: Response, next: NextFunction) => {
    if (err instanceof ValidationError || err instanceof TimingError) return res.status(400).json({ message: err.message });
    if (err instanceof ForbiddenError) return res.status(403).json({ message: err.message });
    if (err instanceof NotFoundError) return res.status(404).json({ message: err.message });
    if (err instanceof ConflictError) return res.status(409).json({ message: err.message });
    next(err);
});

export default router;
