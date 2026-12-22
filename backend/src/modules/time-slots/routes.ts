import { Request, Response, Router } from "express";
import { resolveEditionId } from "../editions/controller";
import { listTimeSlots } from "./controller";

const router = Router();

/**
 * Public list of the default start times of `?edition=<id>` (default: current), in chronological
 * order. They are changed with the edition's setup (PUT /copa-editions/:id/setup).
 */
router.get("/", async (req: Request, res: Response) => {
    res.json(await listTimeSlots(await resolveEditionId(req.query.edition)));
});

export default router;
