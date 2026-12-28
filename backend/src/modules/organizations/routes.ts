import express, { NextFunction, Request, Response, Router } from "express";
import fs from "node:fs/promises";
import path from "node:path";
import { authMiddleware, optionalAuthMiddleware } from "../../middlewares/auth.middleware";
import {
    assertCanManageIdentity,
    createOrganizationPosition,
    deleteOrganizationPosition,
    listEditableOrganizations,
    listManagedOrganizations,
    listOrganizationPositions,
    updateOrganizationPosition,
    assertCanManageMembers,
    ConflictError,
    ForbiddenError,
    getOrganizationHierarchy,
    getOrganizationPermissions,
    IdentityImage,
    setOrganizationImage,
    updateOrganizationIdentity,
    listOrganizationsHierarchy,
    NotFoundError,
    updateOrganizationMembers,
    ValidationError,
} from "./controller";
import { loadViewer, showOrganization } from "./viewer";

const router = Router();

function parseId(raw: unknown): number {
    const id = Number(raw);
    if (!Number.isInteger(id) || id <= 0)
        throw new Error("id must be a positive integer");
    return id;
}

/** Public list of organizations; the members are only for who manages them. The public site uses /atleticas and /diretorias. */
router.get("/", optionalAuthMiddleware, async (req: Request, res: Response) => {
    const viewer = await loadViewer(req.user?.email);
    res.json((await listOrganizationsHierarchy()).map((organization) => showOrganization(organization, viewer)));
});

/** Organizations whose members the logged-in user manages, with their members. */
router.get("/managed", authMiddleware, async (req: Request, res: Response) => {
    res.json(await listManagedOrganizations(req.user!.email));
});

/** Organizations whose name, visual identity and site texts the logged-in user edits (without members). */
router.get("/editable", authMiddleware, async (req: Request, res: Response) => {
    res.json(await listEditableOrganizations(req.user!.email));
});

router.get("/:id", optionalAuthMiddleware, async (req: Request, res: Response) => {
    const id = parseId(req.params.id);
    res.json(showOrganization(await getOrganizationHierarchy(id), await loadViewer(req.user?.email)));
});

/** What the logged-in user can do in this organization. */
router.get("/:id/permissions", authMiddleware, async (req: Request, res: Response) => {
    const id = parseId(req.params.id);
    res.json(await getOrganizationPermissions(req.user!.email, id));
});

/** Text fields of the visual identity (sigla, full name, gradient, accent color, about, links, courses, founded year, site code). */
router.put("/:id/identity", authMiddleware, async (req: Request, res: Response) => {
    const id = parseId(req.params.id);
    await assertCanManageIdentity(req.user!.email, id);
    res.json(showOrganization(await updateOrganizationIdentity(id, req.body ?? {}), await loadViewer(req.user!.email)));
});

const UPLOAD_DIR = path.resolve(process.cwd(), "public", "uploads", "organizations");
const UPLOAD_URL_PREFIX = "/uploads/organizations/";
const IMAGE_EXTENSIONS: Record<string, string> = {
    "image/png": "png",
    "image/jpeg": "jpg",
    "image/webp": "webp",
};

function parseImageKind(raw: unknown): IdentityImage {
    if (raw !== "logo" && raw !== "banner")
        throw new ValidationError("Image must be logo or banner");
    return raw;
}

/** Deletes a previously uploaded image; ignores static/default logos and missing files. */
async function deleteUpload(url: string | null) {
    if (!url?.startsWith(UPLOAD_URL_PREFIX))
        return;
    const fileName = path.basename(url);
    await fs.rm(path.join(UPLOAD_DIR, fileName), { force: true });
}

router.put(
    "/:id/images/:kind",
    authMiddleware,
    express.raw({ type: Object.keys(IMAGE_EXTENSIONS), limit: "5mb" }),
    async (req: Request, res: Response) => {
        const id = parseId(req.params.id);
        const kind = parseImageKind(req.params.kind);
        await assertCanManageIdentity(req.user!.email, id);

        const extension = IMAGE_EXTENSIONS[String(req.headers["content-type"] || "")];
        if (!extension)
            throw new ValidationError("Unsupported image type (png, jpeg, webp)");
        if (!Buffer.isBuffer(req.body) || req.body.length === 0)
            throw new ValidationError("Send an image body (png, jpeg, webp)");

        await fs.mkdir(UPLOAD_DIR, { recursive: true });
        const fileName = `${id}-${kind}-${Date.now()}.${extension}`;
        await fs.writeFile(path.join(UPLOAD_DIR, fileName), req.body);

        const { previous, organization } = await setOrganizationImage(id, kind, `${UPLOAD_URL_PREFIX}${fileName}`);
        await deleteUpload(previous);
        res.json(showOrganization(organization, await loadViewer(req.user!.email)));
    },
);

router.delete("/:id/images/:kind", authMiddleware, async (req: Request, res: Response) => {
    const id = parseId(req.params.id);
    const kind = parseImageKind(req.params.kind);
    await assertCanManageIdentity(req.user!.email, id);

    const { previous, organization } = await setOrganizationImage(id, kind, null);
    await deleteUpload(previous);
    res.json(showOrganization(organization, await loadViewer(req.user!.email)));
});

// --- POSITION HISTORY --- (only for who manages the members)

/** Every period (current and past) of every person in the organization. */
router.get("/:id/positions", authMiddleware, async (req: Request, res: Response) => {
    const id = parseId(req.params.id);
    await assertCanManageMembers(req.user!.email, id);
    res.json(await listOrganizationPositions(id));
});

/** Body: `{ email, role, director_area, started_on, ended_on }` (dates "YYYY-MM-DD"; ended_on null = current). */
router.post("/:id/positions", authMiddleware, async (req: Request, res: Response) => {
    const id = parseId(req.params.id);
    await assertCanManageMembers(req.user!.email, id);
    res.status(201).json(await createOrganizationPosition(req.user!.email, id, req.body ?? {}));
});

/** Body: any of `{ role, director_area, started_on, ended_on }`. */
router.put("/:id/positions/:positionId", authMiddleware, async (req: Request, res: Response) => {
    const id = parseId(req.params.id);
    await assertCanManageMembers(req.user!.email, id);
    res.json(await updateOrganizationPosition(req.user!.email, id, parseId(req.params.positionId), req.body ?? {}));
});

router.delete("/:id/positions/:positionId", authMiddleware, async (req: Request, res: Response) => {
    const id = parseId(req.params.id);
    await assertCanManageMembers(req.user!.email, id);
    res.json(await deleteOrganizationPosition(req.user!.email, id, parseId(req.params.positionId)));
});

/** Batch of member changes: `{ add: [{ email, role, director_area }], remove: [email] }`. */
router.put("/:id/members", authMiddleware, async (req: Request, res: Response) => {
    const id = parseId(req.params.id);
    await assertCanManageMembers(req.user!.email, id);
    res.json(await updateOrganizationMembers(req.user!.email, id, req.body ?? {}));
});

router.use((err: Error, _req: Request, res: Response, next: NextFunction) => {
    if (err.message === "id must be a positive integer")
        return res.status(400).json({ message: err.message });
    if (err instanceof ValidationError)
        return res.status(400).json({ message: err.message });
    if (err instanceof ConflictError)
        return res.status(409).json({ message: err.message });
    if (err instanceof ForbiddenError)
        return res.status(403).json({ message: err.message });
    if (err instanceof NotFoundError)
        return res.status(404).json({ message: err.message });
    next(err);
});

export default router;
