import { NextFunction, Request, Response, Router } from "express";
import { authMiddleware } from "../../middlewares/auth.middleware";
import { NotFoundError, searchUsers } from "../organizations/controller";
import { loadViewer } from "../organizations/viewer";
import { getPublicProfile } from "./controller";

const router = Router();

/** User search (name, nickname, e-mail; at least 3 letters) for pickers: members, rosters, award recipients. Only for who manages people. */
router.get("/search", authMiddleware, async (req: Request, res: Response) => {
    if (!(await loadViewer(req.user!.email)).managesPeople)
        return res.status(403).json({ message: "Only who manages an organization or a team can search people" });
    res.json(await searchUsers(String(req.query.q ?? "")));
});

/** Public profile: positions, teams and awards. */
router.get("/:publicId/profile", async (req: Request, res: Response) => {
    res.json(await getPublicProfile(String(req.params.publicId)));
});

router.use((err: Error, _req: Request, res: Response, next: NextFunction) => {
    if (err instanceof NotFoundError)
        return res.status(404).json({ message: err.message });
    next(err);
});

export default router;
