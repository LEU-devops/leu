import { db } from "../../services/db";
import {
    Product,
    PRODUCT_CATEGORIES,
    PRODUCT_STATUSES,
    ProductCategory,
    ProductStatus,
    SaleState,
} from "../../types/products";
import {
    CalendarOwnerOption,
    insertSalesEvents,
    listOwners,
    loadViewer,
    parseSalesWindow,
    visibleEventIds,
} from "../calendar/controller";
import { dayStartUtc } from "../calendar/timing";
import { EventOwnerRef } from "../calendar/visibility";
import { ForbiddenError, NotFoundError, organizationSummaries, ValidationError } from "../organizations/controller";
import {
    canBuy,
    canManageProducts,
    canViewProduct,
    compareShowcase,
    isProductsArea,
    priceRange,
    PriceRange,
    ProductViewer,
    saleState,
    WindowEnd,
} from "./rules";

export const MAX_IMAGES = 8;
const MAX_SIZES = 20;
const MAX_ITEMS = 30;
/** R$ 100.000,00: a typo guard, not a business rule. */
const MAX_PRICE_CENTS = 10_000_000;

// --- VIEWER ---

/** The calendar's viewer plus the organizations where the user is diretor de Produtos. */
export async function loadProductViewer(email: string | undefined): Promise<ProductViewer> {
    const base = await loadViewer(email);
    const viewer: ProductViewer = {
        leuId: base.leuId,
        isLeuPresidency: base.isLeuPresidency,
        productOrgIds: new Set(base.presidencyOrgIds),
        dmTeamIds: base.dmTeamIds,
        affiliatedOrgIds: base.affiliatedOrgIds,
        rosterTeamIds: base.rosterTeamIds,
    };
    if (email) {
        const directors = await db("organization_positions")
            .where({ user_email: email, role: "diretor" })
            .whereNull("ended_on")
            .select("organization_id", "director_area");
        for (const position of directors)
            if (isProductsArea(position.director_area)) viewer.productOrgIds.add(position.organization_id);
    }
    return viewer;
}

/** Organizations and teams whose products the user manages (the LEU presidency: all of them). */
export async function listProductOwners(email: string): Promise<CalendarOwnerOption[]> {
    const viewer = await loadProductViewer(email);
    return listOwners((owner) => canManageProducts(viewer, owner), viewer.leuId);
}

// --- VIEWS ---

export interface ProductView {
    id: number;
    owner: CalendarOwnerOption;
    name: string;
    description: string | null;
    category: ProductCategory;
    price_cents: number;
    member_price_cents: number | null;
    /** Across the sizes: what the cards show ("a partir de"). */
    price: PriceRange;
    sizes: { label: string; price_cents: number | null; member_price_cents: number | null }[];
    items: string[];
    /** The first one is the cover. */
    images: { id: number; url: string }[];
    /** The product's own link (what the form edits). */
    purchase_url: string | null;
    /** Where "Comprar" leads: the product's link, or else the sales opening's. */
    buy_url: string | null;
    status: ProductStatus;
    sold_out: boolean;
    sales: {
        state: SaleState;
        can_buy: boolean;
        opens_at: string | null;
        closes_at: string | null;
        /** The calendar events, when the viewer can see them (to link to the calendar). */
        opens_event_id: number | null;
        closes_event_id: number | null;
    };
    can_manage: boolean;
    created_at: string;
    updated_at: string;
}

type ProductRow = Product & { team_name: string | null; team_organization_id: number | null };

function productQuery() {
    return db("products as p")
        .leftJoin("sports_teams as t", "t.id", "p.sports_team_id")
        .select<ProductRow[]>("p.*", "t.name as team_name", "t.organization_id as team_organization_id");
}

function ownerRefOf(row: Pick<ProductRow, "organization_id" | "sports_team_id" | "team_organization_id">): EventOwnerRef {
    return row.organization_id !== null
        ? { organizationId: row.organization_id }
        : { teamId: row.sports_team_id!, teamOrganizationId: row.team_organization_id! };
}

function groupBy<T extends { product_id: number }>(rows: T[]): Map<number, T[]> {
    const groups = new Map<number, T[]>();
    for (const row of rows) groups.set(row.product_id, [...(groups.get(row.product_id) ?? []), row]);
    return groups;
}

interface WindowEvent {
    id: number;
    starts_at: string | null;
    start_date: string | null;
    status: string;
    link_url: string | null;
}

function windowEnd(event: WindowEvent | undefined): WindowEnd | null {
    if (!event) return null;
    return { at: event.starts_at ?? dayStartUtc(event.start_date!), cancelled: event.status === "cancelado" };
}

/** The products as the clients see them, in the order given. */
async function toViews(email: string | undefined, viewer: ProductViewer, rows: ProductRow[]): Promise<ProductView[]> {
    if (rows.length === 0) return [];
    const ids = rows.map((row) => row.id);
    const eventIds = rows.flatMap((row) => [row.sales_opens_event_id, row.sales_closes_event_id]).filter((id): id is number => id !== null);
    const [sizes, items, images, events, visible, summaries] = await Promise.all([
        db("product_sizes").whereIn("product_id", ids).orderBy("position", "asc").select("*"),
        db("product_items").whereIn("product_id", ids).orderBy("position", "asc").select("*"),
        db("product_images").whereIn("product_id", ids).orderBy("position", "asc").select("*"),
        eventIds.length > 0
            ? db("calendar_events").whereIn("id", eventIds).select<WindowEvent[]>("id", "starts_at", "start_date", "status", "link_url")
            : Promise.resolve([] as WindowEvent[]),
        visibleEventIds(email, eventIds),
        organizationSummaries(rows.map((row) => row.organization_id ?? row.team_organization_id!)),
    ]);
    const sizesOf = groupBy(sizes);
    const itemsOf = groupBy(items);
    const imagesOf = groupBy(images);
    const eventsById = new Map(events.map((event) => [event.id, event]));
    const now = new Date().toISOString();

    return rows.map((row) => {
        const organization = summaries.get(row.organization_id ?? row.team_organization_id!)!;
        const owner: CalendarOwnerOption = row.organization_id !== null
            ? { kind: "organization", id: row.organization_id, name: organization.name, organization, is_leu: row.organization_id === viewer.leuId }
            : { kind: "team", id: row.sports_team_id!, name: row.team_name!, organization, is_leu: false };
        const opensEvent = row.sales_opens_event_id !== null ? eventsById.get(row.sales_opens_event_id) : undefined;
        const closesEvent = row.sales_closes_event_id !== null ? eventsById.get(row.sales_closes_event_id) : undefined;
        const opens = windowEnd(opensEvent);
        const closes = windowEnd(closesEvent);
        const soldOut = Boolean(row.sold_out);
        const state = saleState(soldOut, opens, closes, now);
        const productSizes = (sizesOf.get(row.id) ?? []).map((size) => ({
            label: size.label,
            price_cents: size.price_cents,
            member_price_cents: size.member_price_cents,
        }));
        return {
            id: row.id,
            owner,
            name: row.name,
            description: row.description,
            category: row.category,
            price_cents: row.price_cents,
            member_price_cents: row.member_price_cents,
            price: priceRange(row.price_cents, row.member_price_cents, productSizes),
            sizes: productSizes,
            items: (itemsOf.get(row.id) ?? []).map((item) => item.description),
            images: (imagesOf.get(row.id) ?? []).map((image) => ({ id: image.id, url: image.url })),
            purchase_url: row.purchase_url,
            buy_url: row.purchase_url ?? opensEvent?.link_url ?? null,
            status: row.status,
            sold_out: soldOut,
            sales: {
                state,
                can_buy: canBuy(state),
                opens_at: opens?.at ?? null,
                closes_at: closes?.at ?? null,
                opens_event_id: opensEvent && visible.has(opensEvent.id) ? opensEvent.id : null,
                closes_event_id: closesEvent && visible.has(closesEvent.id) ? closesEvent.id : null,
            },
            can_manage: canManageProducts(viewer, ownerRefOf(row)),
            created_at: row.created_at,
            updated_at: row.updated_at,
        };
    });
}

function viewRef(view: ProductView): EventOwnerRef {
    return view.owner.kind === "organization"
        ? { organizationId: view.owner.id }
        : { teamId: view.owner.id, teamOrganizationId: view.owner.organization.id };
}

// --- LIST ---

function optionalId(raw: unknown, field: string): number | undefined {
    if (raw === undefined || raw === "") return undefined;
    const id = Number(raw);
    if (!Number.isInteger(id) || id <= 0) throw new ValidationError(`${field} must be a positive integer`);
    return id;
}

export interface ProductQuery {
    organization_id?: unknown;
    team_id?: unknown;
    category?: unknown;
    /** Products whose sales window is this calendar event or an event connected to it. */
    event_id?: unknown;
}

/**
 * The showcase: published products, in the viewer's order (active sales first; LEU, the
 * viewer's AAA and teams before the others). `organization_id` filters products of the
 * organization itself (not of its teams).
 */
export async function listProducts(email: string | undefined, query: ProductQuery): Promise<ProductView[]> {
    const organizationId = optionalId(query.organization_id, "organization_id");
    const teamId = optionalId(query.team_id, "team_id");
    const eventId = optionalId(query.event_id, "event_id");
    const category = query.category === undefined || query.category === "" ? undefined : query.category;
    if (category !== undefined && !PRODUCT_CATEGORIES.includes(category as ProductCategory))
        throw new ValidationError("Invalid category");

    let eventIds: number[] | undefined;
    if (eventId !== undefined) {
        const links = await db("calendar_event_links").where({ event_a_id: eventId }).orWhere({ event_b_id: eventId }).select("event_a_id", "event_b_id");
        eventIds = [eventId, ...links.map((link) => (link.event_a_id === eventId ? link.event_b_id : link.event_a_id))];
    }

    const rows = await productQuery()
        .where("p.status", "publicado")
        .modify((builder) => {
            if (organizationId !== undefined) builder.where("p.organization_id", organizationId);
            if (teamId !== undefined) builder.where("p.sports_team_id", teamId);
            if (category !== undefined) builder.where("p.category", category as string);
            if (eventIds !== undefined)
                builder.where((window) => window.whereIn("p.sales_opens_event_id", eventIds!).orWhereIn("p.sales_closes_event_id", eventIds!));
        });

    const viewer = await loadProductViewer(email);
    const views = await toViews(email, viewer, rows);
    return views.sort((a, b) =>
        compareShowcase(viewer, { owner: viewRef(a), state: a.sales.state, name: a.name }, { owner: viewRef(b), state: b.sales.state, name: b.name }));
}

/** Every product of an owner (drafts and archived included), for its managers: newest first. */
export async function listManagedProducts(email: string, kind: unknown, rawId: unknown): Promise<ProductView[]> {
    const owner = await parseOwner(kind === "team" ? { sports_team_id: rawId } : { organization_id: rawId });
    const viewer = await loadProductViewer(email);
    if (!canManageProducts(viewer, owner)) throw new ForbiddenError("Only the presidency and Produtos directors (or the DMs, for a team) manage these products");
    const rows = await productQuery()
        .modify((builder) => {
            if (owner.organizationId !== undefined) builder.where("p.organization_id", owner.organizationId);
            else builder.where("p.sports_team_id", owner.teamId);
        })
        .orderBy("p.updated_at", "desc");
    return toViews(email, viewer, rows);
}

// --- DETAIL ---

async function productRow(id: number): Promise<ProductRow> {
    const row = await productQuery().where("p.id", id).first();
    if (!row) throw new NotFoundError(`Product ${id} not found`);
    return row;
}

/** A published product, or any product for its managers (404 otherwise). */
export async function getProduct(email: string | undefined, id: number): Promise<ProductView> {
    const row = await productRow(id);
    const viewer = await loadProductViewer(email);
    if (!canViewProduct(viewer, ownerRefOf(row), row.status)) throw new NotFoundError(`Product ${id} not found`);
    const [view] = await toViews(email, viewer, [row]);
    return view;
}

/** The product, if the user manages it. */
async function assertCanManage(email: string, id: number): Promise<{ row: ProductRow; viewer: ProductViewer }> {
    const row = await productRow(id);
    const viewer = await loadProductViewer(email);
    if (!canManageProducts(viewer, ownerRefOf(row))) {
        if (!canViewProduct(viewer, ownerRefOf(row), row.status)) throw new NotFoundError(`Product ${id} not found`);
        throw new ForbiddenError("Only the presidency and Produtos directors (or the DMs, for a team) manage this product");
    }
    return { row, viewer };
}

// --- WRITE ---

function requiredText(value: unknown, field: string, maxLength: number): string {
    const text = optionalText(value, field, maxLength);
    if (text === null) throw new ValidationError(`${field} is required`);
    return text;
}

function optionalText(value: unknown, field: string, maxLength: number): string | null {
    if (value === null || value === undefined) return null;
    if (typeof value !== "string") throw new ValidationError(`${field} must be a string`);
    const trimmed = value.trim();
    if (trimmed.length > maxLength) throw new ValidationError(`${field} must have at most ${maxLength} characters`);
    return trimmed.length > 0 ? trimmed : null;
}

function optionalUrl(value: unknown, field: string): string | null {
    const text = optionalText(value, field, 500);
    if (text === null) return null;
    let url: URL;
    try {
        url = new URL(text);
    } catch {
        throw new ValidationError(`${field} must be a valid URL`);
    }
    if (url.protocol !== "http:" && url.protocol !== "https:") throw new ValidationError(`${field} must be a valid URL`);
    return text;
}

function price(value: unknown, field: string): number {
    if (typeof value !== "number" || !Number.isInteger(value) || value < 0 || value > MAX_PRICE_CENTS)
        throw new ValidationError(`${field} must be an amount in cents`);
    return value;
}

function optionalPrice(value: unknown, field: string): number | null {
    return value === null || value === undefined ? null : price(value, field);
}

function assertMemberPrice(priceCents: number, memberPriceCents: number | null) {
    if (memberPriceCents !== null && memberPriceCents > priceCents)
        throw new ValidationError("The member price must not exceed the price");
}

async function parseOwner(raw: unknown): Promise<EventOwnerRef> {
    if (typeof raw !== "object" || raw === null) throw new ValidationError("owner is required");
    const { organization_id: organizationId, sports_team_id: teamId } = raw as Record<string, unknown>;
    if ((organizationId === undefined || organizationId === null) === (teamId === undefined || teamId === null))
        throw new ValidationError("owner needs exactly one of organization_id or sports_team_id");
    if (organizationId !== undefined && organizationId !== null) {
        const id = optionalId(organizationId, "organization_id")!;
        if (!(await db("organizations").where({ id }).first("id"))) throw new NotFoundError(`Organization ${id} not found`);
        return { organizationId: id };
    }
    const id = optionalId(teamId, "sports_team_id")!;
    const team = await db("sports_teams").where({ id }).first("id", "organization_id");
    if (!team) throw new NotFoundError(`Team ${id} not found`);
    return { teamId: id, teamOrganizationId: team.organization_id };
}

export interface ProductInput {
    /** Creation only: `{ organization_id }` or `{ sports_team_id }`. */
    owner?: unknown;
    name?: unknown;
    description?: unknown;
    category?: unknown;
    price_cents?: unknown;
    member_price_cents?: unknown;
    purchase_url?: unknown;
    status?: unknown;
    sold_out?: unknown;
    /** `[{ label, price_cents?, member_price_cents? }]`, in order. */
    sizes?: unknown;
    /** What comes in a kit, in order. */
    items?: unknown;
    /**
     * The sales window. Omitted (update): unchanged. null: none (the calendar events stay).
     * `{ opens_event_id?, closes_event_id? }`: existing "vendas" events of the owner.
     * `{ opens_at, closes_at? }`: creates the opening (and closing) in the calendar, public.
     */
    sales?: unknown;
}

interface ParsedSizes {
    label: string;
    price_cents: number | null;
    member_price_cents: number | null;
}

function parseSizes(raw: unknown, priceCents: number, memberPriceCents: number | null): ParsedSizes[] {
    if (raw === undefined || raw === null) return [];
    if (!Array.isArray(raw)) throw new ValidationError("sizes must be a list");
    if (raw.length > MAX_SIZES) throw new ValidationError(`A product can have at most ${MAX_SIZES} sizes`);
    const seen = new Set<string>();
    return raw.map((size, index) => {
        if (typeof size !== "object" || size === null) throw new ValidationError("Each size needs a label");
        const entry = size as Record<string, unknown>;
        const label = requiredText(entry.label, `sizes[${index}].label`, 20);
        if (seen.has(label.toLowerCase())) throw new ValidationError(`Duplicate size: ${label}`);
        seen.add(label.toLowerCase());
        const sizePrice = optionalPrice(entry.price_cents, `sizes[${index}].price_cents`);
        const sizeMemberPrice = optionalPrice(entry.member_price_cents, `sizes[${index}].member_price_cents`);
        assertMemberPrice(sizePrice ?? priceCents, sizeMemberPrice ?? memberPriceCents);
        return { label, price_cents: sizePrice, member_price_cents: sizeMemberPrice };
    });
}

function parseItems(raw: unknown): string[] {
    if (raw === undefined || raw === null) return [];
    if (!Array.isArray(raw)) throw new ValidationError("items must be a list");
    if (raw.length > MAX_ITEMS) throw new ValidationError(`A kit can have at most ${MAX_ITEMS} items`);
    return raw.map((item, index) => requiredText(item, `items[${index}]`, 120));
}

function parseFields(input: ProductInput) {
    const category = input.category;
    if (!PRODUCT_CATEGORIES.includes(category as ProductCategory)) throw new ValidationError("Invalid category");
    const status = input.status ?? "rascunho";
    if (!PRODUCT_STATUSES.includes(status as ProductStatus)) throw new ValidationError("Invalid status");
    if (input.sold_out !== undefined && typeof input.sold_out !== "boolean") throw new ValidationError("sold_out must be a boolean");
    const priceCents = price(input.price_cents, "price_cents");
    const memberPriceCents = optionalPrice(input.member_price_cents, "member_price_cents");
    assertMemberPrice(priceCents, memberPriceCents);
    return {
        fields: {
            name: requiredText(input.name, "name", 120),
            description: optionalText(input.description, "description", 2000),
            category: category as ProductCategory,
            price_cents: priceCents,
            member_price_cents: memberPriceCents,
            purchase_url: optionalUrl(input.purchase_url, "purchase_url"),
            status: status as ProductStatus,
            sold_out: input.sold_out === true,
        },
        sizes: parseSizes(input.sizes, priceCents, memberPriceCents),
        items: parseItems(input.items),
    };
}

type SalesPlan =
    | { kind: "keep" }
    | { kind: "link"; opensId: number | null; closesId: number | null }
    | { kind: "create"; opensAt: string; closesAt: string | null };

/** Whether `owner` is an accepted owner of the calendar event. */
async function eventOwnedBy(eventId: number, owner: EventOwnerRef): Promise<boolean> {
    const row = await db("calendar_event_owners")
        .where({ event_id: eventId, status: "aceito" })
        .modify((builder) => {
            if (owner.organizationId !== undefined) builder.where("organization_id", owner.organizationId);
            else builder.where("sports_team_id", owner.teamId);
        })
        .first("id");
    return Boolean(row);
}

/** A "vendas" event at a fixed time, single (not a series), of the product's owner. */
async function salesEvent(raw: unknown, field: string, owner: EventOwnerRef): Promise<{ id: number; starts_at: string } | null> {
    if (raw === undefined || raw === null) return null;
    const id = optionalId(raw, field)!;
    const event = await db("calendar_events").where({ id }).first();
    if (!event) throw new NotFoundError(`Event ${id} not found`);
    if (event.type !== "vendas" || event.starts_at === null || event.ends_at !== null || event.recurrence_weekdays !== null)
        throw new ValidationError("The sales window must be sales events at a fixed time");
    if (!(await eventOwnedBy(id, owner))) throw new ValidationError("The sales events must belong to the product's owner");
    return { id, starts_at: event.starts_at };
}

async function parseSales(raw: unknown, owner: EventOwnerRef): Promise<SalesPlan> {
    if (raw === undefined) return { kind: "keep" };
    if (raw === null) return { kind: "link", opensId: null, closesId: null };
    if (typeof raw !== "object") throw new ValidationError("sales must be an object or null");
    const input = raw as Record<string, unknown>;
    if ("opens_at" in input) return { kind: "create", ...parseSalesWindow(input) };
    const opens = await salesEvent(input.opens_event_id, "opens_event_id", owner);
    const closes = await salesEvent(input.closes_event_id, "closes_event_id", owner);
    if (!opens && !closes) throw new ValidationError("sales needs opens_event_id or closes_event_id");
    if (opens && closes && closes.starts_at <= opens.starts_at) throw new ValidationError("closes_at must be after opens_at");
    return { kind: "link", opensId: opens?.id ?? null, closesId: closes?.id ?? null };
}

function now(): string {
    return new Date().toISOString();
}

type Trx = Parameters<Parameters<typeof db.transaction>[0]>[0];

async function writeChildren(trx: Trx, productId: number, sizes: ParsedSizes[], items: string[]) {
    await trx("product_sizes").where({ product_id: productId }).del();
    await trx("product_items").where({ product_id: productId }).del();
    if (sizes.length > 0)
        await trx("product_sizes").insert(sizes.map((size, position) => ({ product_id: productId, position, ...size })));
    if (items.length > 0)
        await trx("product_items").insert(items.map((description, position) => ({ product_id: productId, position, description })));
}

/** Applies the sales plan: links events, or creates them in the calendar (public, owned by the product's owner). */
async function applySales(trx: Trx, email: string, productId: number, owner: EventOwnerRef, name: string, purchaseUrl: string | null, plan: SalesPlan) {
    if (plan.kind === "keep") return;
    if (plan.kind === "link") {
        await trx("products").where({ id: productId }).update({ sales_opens_event_id: plan.opensId, sales_closes_event_id: plan.closesId });
        return;
    }
    const created = await insertSalesEvents(trx, email, {
        title: name,
        owners: [{ organization_id: owner.organizationId ?? null, sports_team_id: owner.teamId ?? null }],
        audiences: ["publico"],
        opensAt: plan.opensAt,
        closesAt: plan.closesAt,
        linkUrl: purchaseUrl,
    });
    await trx("products").where({ id: productId }).update({ sales_opens_event_id: created.opensId, sales_closes_event_id: created.closesId });
}

export async function createProduct(email: string, input: ProductInput): Promise<ProductView> {
    const owner = await parseOwner(input.owner);
    const viewer = await loadProductViewer(email);
    if (!canManageProducts(viewer, owner)) throw new ForbiddenError("Only the presidency and Produtos directors (or the DMs, for a team) manage these products");
    const { fields, sizes, items } = parseFields(input);
    const sales = await parseSales(input.sales, owner);

    const id = await db.transaction(async (trx) => {
        const [row] = await trx("products")
            .insert({
                ...fields,
                organization_id: owner.organizationId ?? null,
                sports_team_id: owner.teamId ?? null,
                sales_opens_event_id: null,
                sales_closes_event_id: null,
                created_by: email,
                updated_by: email,
                created_at: now(),
                updated_at: now(),
            })
            .returning("id");
        const productId = (typeof row === "object" ? row.id : row) as number;
        await writeChildren(trx, productId, sizes, items);
        await applySales(trx, email, productId, owner, fields.name, fields.purchase_url, sales);
        return productId;
    });
    return getProduct(email, id);
}

/** Replaces every field (same body as the creation, without `owner`); `sales` omitted keeps the window. */
export async function updateProduct(email: string, id: number, input: ProductInput): Promise<ProductView> {
    const { row } = await assertCanManage(email, id);
    const owner = ownerRefOf(row);
    const { fields, sizes, items } = parseFields(input);
    const sales = await parseSales(input.sales, owner);

    await db.transaction(async (trx) => {
        await trx("products").where({ id }).update({ ...fields, updated_by: email, updated_at: now() });
        await writeChildren(trx, id, sizes, items);
        await applySales(trx, email, id, owner, fields.name, fields.purchase_url, sales);
    });
    return getProduct(email, id);
}

/** Deletes the product; returns the URLs of its images, for the routes to delete the files. */
export async function deleteProduct(email: string, id: number): Promise<string[]> {
    await assertCanManage(email, id);
    const images = await db("product_images").where({ product_id: id }).select("url");
    await db("products").where({ id }).del();
    return images.map((image) => image.url);
}

// --- IMAGES ---

/** Checks the user manages the product and it has room for another image. */
export async function assertCanAddImage(email: string, id: number): Promise<void> {
    await assertCanManage(email, id);
    const [{ count }] = await db("product_images").where({ product_id: id }).count<{ count: number | string }[]>({ count: "*" });
    if (Number(count) >= MAX_IMAGES) throw new ValidationError(`A product can have at most ${MAX_IMAGES} images`);
}

export async function addProductImage(email: string, id: number, url: string): Promise<ProductView> {
    const last = await db("product_images").where({ product_id: id }).max<{ max: number | null }[]>({ max: "position" });
    await db("product_images").insert({ product_id: id, url, position: (last[0]?.max ?? -1) + 1 });
    await db("products").where({ id }).update({ updated_by: email, updated_at: now() });
    return getProduct(email, id);
}

/** Removes one image; returns its URL (for the routes to delete the file) and the product. */
export async function removeProductImage(email: string, id: number, imageId: number): Promise<{ url: string; product: ProductView }> {
    await assertCanManage(email, id);
    const image = await db("product_images").where({ id: imageId, product_id: id }).first();
    if (!image) throw new NotFoundError(`Image ${imageId} not found`);
    await db.transaction(async (trx) => {
        await trx("product_images").where({ id: imageId }).del();
        const rest = await trx("product_images").where({ product_id: id }).orderBy("position", "asc").select("id");
        for (const [position, { id: restId }] of rest.entries())
            await trx("product_images").where({ id: restId }).update({ position });
        await trx("products").where({ id }).update({ updated_by: email, updated_at: now() });
    });
    return { url: image.url, product: await getProduct(email, id) };
}

/** Body: `{ ids }`, every image of the product in the new order (the first is the cover). */
export async function reorderProductImages(email: string, id: number, rawIds: unknown): Promise<ProductView> {
    await assertCanManage(email, id);
    const current = await db("product_images").where({ product_id: id }).select("id");
    const ids = Array.isArray(rawIds) ? rawIds : [];
    const currentIds = new Set(current.map((image) => image.id));
    if (ids.length !== currentIds.size || !ids.every((imageId) => currentIds.has(imageId)) || new Set(ids).size !== ids.length)
        throw new ValidationError("ids must list every image of the product once");
    await db.transaction(async (trx) => {
        for (const [position, imageId] of ids.entries())
            await trx("product_images").where({ id: imageId }).update({ position });
        await trx("products").where({ id }).update({ updated_by: email, updated_at: now() });
    });
    return getProduct(email, id);
}

// --- SALES EVENTS (picker) ---

export interface SalesEventOption {
    id: number;
    title: string;
    starts_at: string;
    status: string;
}

/**
 * "vendas" events at a fixed time of an owner, from 60 days ago on, to link as a product's sales
 * window (e.g. a party's sales created from the calendar). Managers of the owner's products.
 */
export async function listSalesEvents(email: string, kind: unknown, rawId: unknown): Promise<SalesEventOption[]> {
    const owner = await parseOwner(kind === "team" ? { sports_team_id: rawId } : { organization_id: rawId });
    const viewer = await loadProductViewer(email);
    if (!canManageProducts(viewer, owner)) throw new ForbiddenError("Only the presidency and Produtos directors (or the DMs, for a team) manage these products");
    const since = new Date(Date.now() - 60 * 24 * 60 * 60 * 1000).toISOString();
    return db("calendar_events as e")
        .join("calendar_event_owners as ow", "ow.event_id", "e.id")
        .where("ow.status", "aceito")
        .modify((builder) => {
            if (owner.organizationId !== undefined) builder.where("ow.organization_id", owner.organizationId);
            else builder.where("ow.sports_team_id", owner.teamId);
        })
        .where("e.type", "vendas")
        .whereNotNull("e.starts_at")
        .whereNull("e.ends_at")
        .whereNull("e.recurrence_weekdays")
        .where("e.starts_at", ">=", since)
        .orderBy("e.starts_at", "asc")
        .select<SalesEventOption[]>("e.id", "e.title", "e.starts_at", "e.status");
}
