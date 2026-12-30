import { Request, Response, Router } from "express";
import { ValidationError } from "../organizations/controller";
import { criar, entrar, jogar, limpar, revanche, sair, ver } from "./controller";
import { parseLance } from "./validation";

/**
 * The online button football (/champions-leugue): two devices that take turns and ask from time to time if there is something new.
 * No login, and nothing about who plays. Errors are answered by the error middleware.
 */
const router = Router();

router.use((_req, res, next) => {
    res.set("Cache-Control", "no-store");
    next();
});

/** Whether it can be played now. The site only offers it after this answer. */
router.get("/", async (_req: Request, res: Response) => {
    try {
        await limpar();
        res.json({ ok: true });
    } catch (error) {
        console.error("[botao] the table is not there:", error instanceof Error ? error.message : error);
        res.status(503).json({ message: "The online matches are closed" });
    }
});

router.post("/", async (_req: Request, res: Response) => {
    const partida = await criar();
    if (!partida) return res.status(503).json({ message: "Too many matches now" });
    return res.status(201).json(partida);
});

/** `?v=` is the version the device already has: 204 when it is still the one. */
router.get("/:id", async (req: Request<{ id: string }>, res: Response) => {
    const situacao = await ver(req.params.id);
    if (req.query.v === String(situacao.versao)) return res.sendStatus(204);
    return res.json(situacao);
});

router.post("/:id/entrar", async (req: Request<{ id: string }>, res: Response) => {
    res.status(201).json(await entrar(req.params.id));
});

/** Body: `chave`, `rodada` and the flick. */
router.post("/:id/lances", async (req: Request<{ id: string }>, res: Response) => {
    const lance = parseLance(req.body);
    if (!lance) throw new ValidationError("The flick is invalid");
    await jogar(req.params.id, req.body.chave, req.body.rodada, lance);
    res.sendStatus(204);
});

router.post("/:id/revanche", async (req: Request<{ id: string }>, res: Response) => {
    await revanche(req.params.id, req.body?.chave);
    res.sendStatus(204);
});

router.post("/:id/sair", async (req: Request<{ id: string }>, res: Response) => {
    await sair(req.params.id, req.body?.chave);
    res.sendStatus(204);
});

export default router;
