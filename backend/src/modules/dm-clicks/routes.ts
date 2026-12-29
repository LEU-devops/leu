import { Request, Response, Router } from "express";
import { authMiddleware } from "../../middlewares/auth.middleware";
import { requireLeuBoard } from "../../middlewares/permission.middleware";
import { clientIp } from "../../utils/clientIp";
import { countDmClick, listDmClicks } from "./controller";
import { createLimiter, parseTeam } from "./validation";

/** Clicks on "Chamar na DM", in the pages of the teams. A click does not mean that the message was sent. */
const router = Router();

/** High enough for many people on the same network, as in the university. */
const allows = createLimiter(30, 60_000);

/** Body: `time`, the id of the team's page. Nothing about the person is stored. */
router.post("/cliques-dm", async (req: Request, res: Response) => {
    const time = parseTeam(req.body);
    if (!time) return res.status(400).json({ message: "time is invalid" });
    if (!allows(clientIp(req))) return res.status(429).json({ message: "Too many clicks from this address. Try again later." });
    await countDmClick(time);
    return res.status(204).end();
});

/** Total of each team. `?mes=2026-12` narrows it to a month. Only the LEU board. */
router.get("/cliques-dm", authMiddleware, requireLeuBoard, async (req: Request, res: Response) => {
    const { mes } = req.query;
    res.json(await listDmClicks(typeof mes === "string" && mes ? mes : undefined));
});

export default router;
