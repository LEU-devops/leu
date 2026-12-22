import { Request, Response, Router } from "express";
import { authMiddleware } from "../../middlewares/auth.middleware";
import { requireCopasManager } from "../../middlewares/permission.middleware";
import { createSport, deleteSport, listSports, updateSport } from "../modalities/controller";

/** Sports ("Vôlei"): their type ("chaveamento" | "provas") and default duration, shared by their modalities (one per gender). */
const router = Router();

const canManage = [authMiddleware, requireCopasManager];

router.get("/", async (_req: Request, res: Response) => {
    res.json(await listSports());
});

/** Body: { "name": "Vôlei", "type": "chaveamento", "defaultMinutes": 90 }. */
router.post("/", ...canManage, async (req: Request, res: Response) => {
    res.status(201).json(await createSport(req.body ?? {}));
});

/** Same body. A new name renames its modalities; the type cannot change once it was played. */
router.put("/:id", ...canManage, async (req: Request, res: Response) => {
    res.json(await updateSport(Number(req.params.id), req.body ?? {}));
});

/** Removes the sport and its modalities; only when nothing was played in them. */
router.delete("/:id", ...canManage, async (req: Request, res: Response) => {
    await deleteSport(Number(req.params.id));
    res.sendStatus(204);
});

export default router;
