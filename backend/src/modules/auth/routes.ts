import express, { NextFunction, Request, Response, Router } from "express";
import fs from "node:fs/promises";
import path from "node:path";
import { authMiddleware, noStore } from "../../middlewares/auth.middleware";
import { clientIp } from "../../utils/clientIp";
import { signToken } from "../../utils/jwt";
import {
  changePassword,
  ConflictError,
  getProfile,
  getUserPayload,
  LeakedPasswordError,
  logIn,
  signUp,
  TurnstileError,
  UnauthorizedError,
  updateProfile,
  updateProfilePhoto,
  ValidationError,
} from "./controller";
import { TooManyAttemptsError } from "./attempts";

const router = Router();
router.use(noStore);

// --- LOGIN ---
/** Body: `{ email, password, turnstileToken? }`. The token is only needed when the answer asks for it (400, code "turnstile"). */
router.post("/login", async (req: Request, res: Response) => {
  const email = await logIn(req.body ?? {}, clientIp(req));
  if (email === null) return res.sendStatus(401);

  return res.json({
    token: signToken(await getUserPayload(email)),
  });
});

// --- REGISTER ---
/** Body: `{ email, password, nickname, fullName?, ra?, course?, turnstileToken }`. Answers like the login. */
router.post("/register", async (req: Request, res: Response) => {
  const email = await signUp(req.body ?? {}, clientIp(req));

  return res.status(201).json({
    token: signToken(await getUserPayload(email)),
  });
});

router.get("/me", authMiddleware, async (req: Request, res: Response) => {
  res.json(await getProfile(req.user!.email));
});

/** Body: any of `{ nickname, fullName, ra, course }`; null clears an optional field. */
router.put("/me", authMiddleware, async (req: Request, res: Response) => {
  res.json(await updateProfile(req.user!.email, req.body ?? {}));
});

/** Body: `{ currentPassword, newPassword }`. */
router.put("/me/password", authMiddleware, async (req: Request, res: Response) => {
  await changePassword(req.user!.email, req.body ?? {});
  res.sendStatus(204);
});

router.put(
  "/me/photo",
  authMiddleware,
  express.raw({
    type: ["image/png", "image/jpeg", "image/webp"],
    limit: "5mb",
  }),
  async (req: Request, res: Response) => {
    if (!Buffer.isBuffer(req.body) || req.body.length === 0)
      throw new ValidationError("Send an image body (png, jpeg, webp)");

    const contentType = String(req.headers["content-type"] || "");
    const extension =
      contentType === "image/png"
        ? "png"
        : contentType === "image/webp"
          ? "webp"
          : contentType === "image/jpeg"
            ? "jpg"
            : null;

    if (!extension) throw new ValidationError("Unsupported image type");

    const baseDir = path.resolve(
      process.cwd(),
      "public",
      "uploads",
      "profiles",
    );
    await fs.mkdir(baseDir, { recursive: true });

    const safeEmail = req.user!.email.replace(/[^a-zA-Z0-9._-]/g, "_");
    const fileName = `${safeEmail}-${Date.now()}.${extension}`;
    const destination = path.join(baseDir, fileName);

    await fs.writeFile(destination, req.body);
    const profileUrl = `/uploads/profiles/${fileName}`;
    res.json(await updateProfilePhoto(req.user!.email, profileUrl));
  },
);

router.use((err: Error, _req: Request, res: Response, next: NextFunction) => {
  if (err instanceof TooManyAttemptsError)
    return res.status(429).set("Retry-After", String(err.wait)).json({ message: err.message });
  if (err instanceof TurnstileError || err instanceof LeakedPasswordError)
    return res.status(400).json({ message: err.message, code: err.code });
  if (err instanceof ValidationError)
    return res.status(400).json({ message: err.message });
  if (err instanceof UnauthorizedError)
    return res.status(401).json({ message: "Unauthorized" });
  if (err instanceof ConflictError)
    return res.status(409).json({ message: err.message });
  next(err);
});

export default router;
