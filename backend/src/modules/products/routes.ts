import express, { NextFunction, Request, Response, Router } from "express";
import fs from "node:fs/promises";
import path from "node:path";
import { authMiddleware, optionalAuthMiddleware } from "../../middlewares/auth.middleware";
import { TimingError } from "../calendar/timing";
import { ConflictError, ForbiddenError, NotFoundError, ValidationError } from "../organizations/controller";
import {
    addProductImage,
    assertCanAddImage,
    createProduct,
    deleteProduct,
    getProduct,
    listManagedProducts,
    listProductOwners,
    listProducts,
    listSalesEvents,
    removeProductImage,
    reorderProductImages,
    updateProduct,
} from "./controller";

const router = Router();

function parseId(raw: unknown): number {
    const id = Number(raw);
    if (!Number.isInteger(id) || id <= 0)
        throw new ValidationError("id must be a positive integer");
    return id;
}

/**
 * Public: the showcase (published products, in the viewer's order). Query, all optional:
 * `organization_id` (products of the organization itself), `team_id`, `category`, `event_id`
 * (products whose sales window is that calendar event or one connected to it).
 */
router.get("/", optionalAuthMiddleware, async (req: Request, res: Response) => {
    res.json(await listProducts(req.user?.email, req.query));
});

/** Login. Organizations and teams whose products the user manages. */
router.get("/owners", authMiddleware, async (req: Request, res: Response) => {
    res.json(await listProductOwners(req.user!.email));
});

/** Managers of the owner. Query: `kind` ("organization" | "team") and `id`. Every product of the owner, drafts included. */
router.get("/manage", authMiddleware, async (req: Request, res: Response) => {
    res.json(await listManagedProducts(req.user!.email, req.query.kind, req.query.id));
});

/** Managers of the owner. Query: `kind` and `id`. Its "vendas" events at a fixed time, to link as a sales window. */
router.get("/sales-events", authMiddleware, async (req: Request, res: Response) => {
    res.json(await listSalesEvents(req.user!.email, req.query.kind, req.query.id));
});

/** Public if published; drafts and archived products only for their managers (404 otherwise). */
router.get("/:id", optionalAuthMiddleware, async (req: Request, res: Response) => {
    res.json(await getProduct(req.user?.email, parseId(req.params.id)));
});

/**
 * Managers of the owner. Body: `{ owner: { organization_id } | { sports_team_id }, name, description,
 * category, price_cents, member_price_cents, purchase_url, status, sold_out, sizes: [{ label,
 * price_cents?, member_price_cents? }], items: [string], sales }`; `sales`: null,
 * `{ opens_event_id?, closes_event_id? }` or `{ opens_at, closes_at? }` (creates the calendar events).
 */
router.post("/", authMiddleware, async (req: Request, res: Response) => {
    res.status(201).json(await createProduct(req.user!.email, req.body ?? {}));
});

/** Managers of the product. Body: same as the creation, without `owner`; `sales` omitted keeps the window. */
router.put("/:id", authMiddleware, async (req: Request, res: Response) => {
    res.json(await updateProduct(req.user!.email, parseId(req.params.id), req.body ?? {}));
});

const UPLOAD_DIR = path.resolve(process.cwd(), "public", "uploads", "products");
const UPLOAD_URL_PREFIX = "/uploads/products/";
const IMAGE_EXTENSIONS: Record<string, string> = {
    "image/png": "png",
    "image/jpeg": "jpg",
    "image/webp": "webp",
};

async function deleteUpload(url: string) {
    if (!url.startsWith(UPLOAD_URL_PREFIX))
        return;
    await fs.rm(path.join(UPLOAD_DIR, path.basename(url)), { force: true });
}

/** Managers of the product. 204; the image files go with it. */
router.delete("/:id", authMiddleware, async (req: Request, res: Response) => {
    const urls = await deleteProduct(req.user!.email, parseId(req.params.id));
    await Promise.all(urls.map(deleteUpload));
    res.sendStatus(204);
});

/** Managers of the product. Body: the image (png, jpeg, webp; up to 5 MB), appended at the end. */
router.post(
    "/:id/images",
    authMiddleware,
    express.raw({ type: Object.keys(IMAGE_EXTENSIONS), limit: "5mb" }),
    async (req: Request, res: Response) => {
        const id = parseId(req.params.id);
        await assertCanAddImage(req.user!.email, id);

        const extension = IMAGE_EXTENSIONS[String(req.headers["content-type"] || "")];
        if (!extension)
            throw new ValidationError("Unsupported image type (png, jpeg, webp)");
        if (!Buffer.isBuffer(req.body) || req.body.length === 0)
            throw new ValidationError("Send an image body (png, jpeg, webp)");

        await fs.mkdir(UPLOAD_DIR, { recursive: true });
        const fileName = `${id}-${Date.now()}.${extension}`;
        await fs.writeFile(path.join(UPLOAD_DIR, fileName), req.body);
        res.status(201).json(await addProductImage(req.user!.email, id, `${UPLOAD_URL_PREFIX}${fileName}`));
    },
);

/** Managers of the product. Body: `{ ids }`, every image id in the new order (the first is the cover). */
router.put("/:id/images/order", authMiddleware, async (req: Request, res: Response) => {
    res.json(await reorderProductImages(req.user!.email, parseId(req.params.id), req.body?.ids));
});

/** Managers of the product. */
router.delete("/:id/images/:imageId", authMiddleware, async (req: Request, res: Response) => {
    const { url, product } = await removeProductImage(req.user!.email, parseId(req.params.id), parseId(req.params.imageId));
    await deleteUpload(url);
    res.json(product);
});

router.use((err: Error, _req: Request, res: Response, next: NextFunction) => {
    if (err instanceof ValidationError || err instanceof TimingError) return res.status(400).json({ message: err.message });
    if (err instanceof ForbiddenError) return res.status(403).json({ message: err.message });
    if (err instanceof NotFoundError) return res.status(404).json({ message: err.message });
    if (err instanceof ConflictError) return res.status(409).json({ message: err.message });
    next(err);
});

export default router;
