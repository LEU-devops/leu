import { Request, Response, Router } from "express";
import { authMiddleware } from "../../middlewares/auth.middleware";
import { requireLeuBoard } from "../../middlewares/permission.middleware";
import { ValidationError } from "../organizations/controller";
import { createContact, hashIp, listContacts, markAnswered, overLimit, verifyTurnstile } from "./controller";
import { parseContact } from "./validation";

/** Contact messages: a public form endpoint and the LEU board's list. Errors are answered by the error middleware. */
const router = Router();

function clientIp(req: Request): string {
    const forwarded = req.headers["x-forwarded-for"];
    const first = (Array.isArray(forwarded) ? forwarded[0] : forwarded)?.split(",")[0]?.trim();
    return first || req.socket.remoteAddress || "unknown";
}

/** Body: the form fields, `turnstileToken` and the `website` trap field (must stay empty). */
router.post("/contato", async (req: Request, res: Response) => {
    const body = req.body ?? {};
    // Honeypot: a bot filled the hidden field. Answer as if it worked, save nothing.
    if (typeof body.website === "string" && body.website.trim() !== "") return res.status(201).json({ ok: true });

    const parsed = parseContact(body);
    if ("errors" in parsed) return res.status(400).json({ message: "Invalid contact", errors: parsed.errors });

    const ip = clientIp(req);
    if (!(await verifyTurnstile(body.turnstileToken, ip)))
        return res.status(400).json({ message: "Turnstile check failed", errors: { turnstile: "Não foi possível confirmar que você não é um robô. Tente de novo." } });

    const ipHash = hashIp(ip);
    if (await overLimit(ipHash)) return res.status(429).json({ message: "Too many messages from this address. Try again later." });

    await createContact(parsed.input, ipHash);
    return res.status(201).json({ ok: true });
});

/** `?assunto=&origem=&status=` narrow the list. Only the LEU board. */
router.get("/contatos", authMiddleware, requireLeuBoard, async (req: Request, res: Response) => {
    const read = (value: unknown) => (typeof value === "string" && value ? value : undefined);
    res.json(await listContacts({ assunto: read(req.query.assunto), origem: read(req.query.origem), status: read(req.query.status) }));
});

router.patch("/contatos/:id/respondido", authMiddleware, requireLeuBoard, async (req: Request, res: Response) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) throw new ValidationError("id must be a positive integer");
    res.json(await markAnswered(id));
});

export default router;
