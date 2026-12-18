import { Request, Response, Router } from "express";
import { ValidationError } from "../organizations/controller";
import { getAtletica, listAtleticas, listDiretorias } from "./controller";

/** Public, read-only routes of the institutional site. Errors are answered by the error middleware. */
const router = Router();

router.get("/atleticas", async (_req: Request, res: Response) => {
    res.json(await listAtleticas());
});

/** `:sigla` is the site code, e.g. "FEEC". */
router.get("/atleticas/:sigla", async (req: Request, res: Response) => {
    res.json(await getAtletica(String(req.params.sigla)));
});

/** `?entidade=` is "LEU" or the site code of an AAA. */
router.get("/diretorias", async (req: Request, res: Response) => {
    if (typeof req.query.entidade !== "string" || req.query.entidade.length === 0)
        throw new ValidationError("entidade is required");
    res.json(await listDiretorias(req.query.entidade));
});

export default router;
