import { NextFunction, Request, Response, Router } from "express";
import { authMiddleware, optionalAuthMiddleware } from "../../middlewares/auth.middleware";
import { ConflictError, ForbiddenError, NotFoundError, ValidationError } from "../organizations/controller";
import { loadViewer } from "../organizations/viewer";
import {
    createSportsTeam,
    createTeamStint,
    deleteTeamStint,
    listTeamStints,
    updateTeamStint,
    deleteSportsTeam,
    getSportsTeam,
    getSportsTeamPermissions,
    listSportsTeams,
    renameSportsTeam,
    setSportsTeamRoster,
} from "./controller";

const router = Router();

function parseId(raw: unknown): number {
    const id = Number(raw);
    if (!Number.isInteger(id) || id <= 0)
        throw new ValidationError("id must be a positive integer");
    return id;
}

/** Public list of teams with rosters (e-mails only for who manages the team); `?organization_id=` narrows to one organization. */
router.get("/", optionalAuthMiddleware, async (req: Request, res: Response) => {
    const organizationId = req.query.organization_id === undefined ? undefined : parseId(req.query.organization_id);
    res.json(await listSportsTeams({ organizationId }, await loadViewer(req.user?.email)));
});

/** Public team page data: roster and awards. */
router.get("/:id", optionalAuthMiddleware, async (req: Request, res: Response) => {
    res.json(await getSportsTeam(parseId(req.params.id), await loadViewer(req.user?.email)));
});

router.get("/:id/permissions", authMiddleware, async (req: Request, res: Response) => {
    res.json(await getSportsTeamPermissions(req.user!.email, parseId(req.params.id)));
});

/** Body: `{ organization_id, name }`. */
router.post("/", authMiddleware, async (req: Request, res: Response) => {
    res.status(201).json(await createSportsTeam(req.user!.email, req.body ?? {}));
});

/** Body: `{ name }`. */
router.put("/:id", authMiddleware, async (req: Request, res: Response) => {
    res.json(await renameSportsTeam(req.user!.email, parseId(req.params.id), req.body ?? {}));
});

router.delete("/:id", authMiddleware, async (req: Request, res: Response) => {
    await deleteSportsTeam(req.user!.email, parseId(req.params.id));
    res.sendStatus(204);
});

/** Sets the current roster (ending/starting periods today). Body: `{ members: [{ email, is_athlete, is_dm }] }`. */
router.put("/:id/members", authMiddleware, async (req: Request, res: Response) => {
    res.json(await setSportsTeamRoster(req.user!.email, parseId(req.params.id), req.body ?? {}));
});

// --- ROSTER HISTORY --- (read: public; write: same people who edit the roster)

router.get("/:id/stints", optionalAuthMiddleware, async (req: Request, res: Response) => {
    res.json(await listTeamStints(parseId(req.params.id), await loadViewer(req.user?.email)));
});

/** Body: `{ email, role: "atleta" | "dm", started_on, ended_on }` (dates "YYYY-MM-DD"; ended_on null = current). */
router.post("/:id/stints", authMiddleware, async (req: Request, res: Response) => {
    res.status(201).json(await createTeamStint(req.user!.email, parseId(req.params.id), req.body ?? {}));
});

router.put("/:id/stints/:stintId", authMiddleware, async (req: Request, res: Response) => {
    res.json(await updateTeamStint(req.user!.email, parseId(req.params.id), parseId(req.params.stintId), req.body ?? {}));
});

router.delete("/:id/stints/:stintId", authMiddleware, async (req: Request, res: Response) => {
    res.json(await deleteTeamStint(req.user!.email, parseId(req.params.id), parseId(req.params.stintId)));
});

router.use((err: Error, _req: Request, res: Response, next: NextFunction) => {
    if (err instanceof ValidationError) return res.status(400).json({ message: err.message });
    if (err instanceof ForbiddenError) return res.status(403).json({ message: err.message });
    if (err instanceof NotFoundError) return res.status(404).json({ message: err.message });
    if (err instanceof ConflictError) return res.status(409).json({ message: err.message });
    next(err);
});

export default router;
