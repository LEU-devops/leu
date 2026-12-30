import { setTimeout as wait } from "node:timers/promises";
import { Request, Response, Router } from "express";
import { recuperacaoConfig } from "../../config/recuperacao";
import { verifyTurnstile } from "../../services/turnstile";
import { clientIp } from "../../utils/clientIp";
import { isAvailable, isValidPassword, requestReset, resetPassword } from "./controller";

/** Password recovery ("Esqueci a senha"): ask for the link by e-mail and use it to choose another password. */
const router = Router();

/** Whether the recovery is on, so the page can say it before asking for anything. */
router.get("/", (_req: Request, res: Response) => {
    res.json({ available: isAvailable() });
});

router.use((_req, res, next) => {
    if (!isAvailable()) return res.status(503).json({ message: "Password recovery is not set up" });
    next();
});

/** Body: `{ email, turnstileToken }`. The answer, and how long it takes, are the same with or without an account. */
router.post("/", async (req: Request, res: Response) => {
    const { email, turnstileToken } = req.body ?? {};
    if (typeof email !== "string" || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) || email.length > 255)
        return res.status(400).json({ message: "email must be a valid e-mail" });
    if (!(await verifyTurnstile(turnstileToken, clientIp(req))))
        return res.status(400).json({ message: "Turnstile check failed", code: "turnstile" });

    const sending = requestReset(email).catch((error) => console.error("[senha] request failed:", error instanceof Error ? error.name : "unknown"));
    await Promise.all([sending, wait(recuperacaoConfig.tempoMinimoMs)]);
    return res.status(202).json({ ok: true });
});

/** Body: `{ token, password }`. */
router.post("/confirm", async (req: Request, res: Response) => {
    const { token, password } = req.body ?? {};
    if (!isValidPassword(password)) return res.status(400).json({ message: "password does not follow the rules", code: "password" });
    if (!(await resetPassword(token, password))) return res.status(410).json({ message: "The link expired or was already used", code: "link" });
    return res.sendStatus(204);
});

export default router;
