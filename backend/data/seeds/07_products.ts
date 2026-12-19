import type { Knex } from "knex";
import { email, ORG, syncSequences, TEAM } from "../seed-utils";

/**
 * Showcase products covering every sale state: on sale with no window (LEU hoodie, FEE mug,
 * LEU Futsal jersey), upcoming (FODEU ticket, linked to the sales opening in 06_calendar and
 * buying through its link), open until a date (AAAKI Kit Inverno, with an opening and a
 * closing), sold out, a draft and an archived one. Prices in cents; some have a ClubLEU price
 * and sizes with their own prices. No images: the cards fall back to the owner's colors.
 */

type Owner = { organization_id: number } | { sports_team_id: number };

interface SeedProduct {
    id: number;
    owner: Owner;
    name: string;
    category: string;
    price_cents: number;
    member_price_cents?: number;
    description?: string;
    purchase_url?: string;
    status?: string;
    sold_out?: boolean;
    sales?: { opens?: number; closes?: number };
    sizes?: (string | [string, number, number?])[];
    items?: string[];
    created_by: string;
}

const PRODUCTS: SeedProduct[] = [
    {
        id: 1, owner: { organization_id: ORG.LEU }, name: "Moletom LEU 2026", category: "roupa",
        price_cents: 18000, member_price_cents: 16000,
        description: "Moletom canguru com o brasão da LEU bordado no peito. Algodão e poliéster.",
        purchase_url: "https://example.com/leu/moletom", sizes: ["P", "M", "G", ["GG", 19000, 17000]],
        created_by: email("pedro"),
    },
    {
        id: 2, owner: { organization_id: ORG.LEU }, name: "Ingresso FODEU: 1º lote", category: "ingresso",
        price_cents: 6000, member_price_cents: 5000,
        description: "Open bar. O 1º lote abre junto com as vendas no calendário.",
        sales: { opens: 1 }, created_by: email("pedro"),
    },
    {
        id: 3, owner: { organization_id: ORG.KI }, name: "Kit Inverno", category: "kit",
        price_cents: 22000, member_price_cents: 20000,
        purchase_url: "https://example.com/ki/kit-inverno", sizes: ["P", "M", "G"],
        items: ["Moletom", "Calça de moletom", "Gorro"], sales: { opens: 11, closes: 13 },
        created_by: email("matheus"),
    },
    {
        id: 4, owner: { organization_id: ORG.FEE }, name: "Caneca AAAFEE", category: "acessorio",
        price_cents: 3500, description: "Caneca de porcelana, 350 ml.",
        purchase_url: "https://example.com/fee/caneca", created_by: email("juliana"),
    },
    {
        id: 5, owner: { organization_id: ORG.FEE }, name: "Camiseta Calourada", category: "roupa",
        price_cents: 5000, member_price_cents: 4500, sizes: ["P", "M", "G", "GG"], sold_out: true,
        purchase_url: "https://example.com/fee/camiseta", created_by: email("juliana"),
    },
    {
        id: 6, owner: { sports_team_id: TEAM.LEU_FUTSAL }, name: "Camisa de jogo LEU Futsal", category: "roupa",
        price_cents: 9000, sizes: ["P", "M", "G", "GG"],
        description: "A camisa oficial do time, igual à dos jogos.",
        purchase_url: "https://example.com/leu-futsal/camisa", created_by: email("rafael"),
    },
    {
        id: 7, owner: { organization_id: ORG.FEA }, name: "Boné AAAFEA", category: "acessorio",
        price_cents: 4000, status: "rascunho", created_by: email("isabela"),
    },
    {
        id: 8, owner: { organization_id: ORG.FEE }, name: "Kit Treino 2025", category: "kit",
        price_cents: 15000, items: ["Camiseta dry-fit", "Shorts"], status: "arquivado",
        created_by: email("juliana"),
    },
];

export async function seed(knex: Knex): Promise<void> {
    const createdAt = new Date().toISOString();
    await knex("products").insert(PRODUCTS.map((product) => ({
        id: product.id,
        organization_id: "organization_id" in product.owner ? product.owner.organization_id : null,
        sports_team_id: "sports_team_id" in product.owner ? product.owner.sports_team_id : null,
        name: product.name,
        description: product.description ?? null,
        category: product.category,
        price_cents: product.price_cents,
        member_price_cents: product.member_price_cents ?? null,
        purchase_url: product.purchase_url ?? null,
        status: product.status ?? "publicado",
        sold_out: product.sold_out ?? false,
        sales_opens_event_id: product.sales?.opens ?? null,
        sales_closes_event_id: product.sales?.closes ?? null,
        created_by: product.created_by,
        updated_by: product.created_by,
        created_at: createdAt,
        updated_at: createdAt,
    })));
    await syncSequences(knex, ["products"]);

    const sizes = PRODUCTS.flatMap((product) => (product.sizes ?? []).map((size, position) => {
        const [label, price, memberPrice] = typeof size === "string" ? [size] : size;
        return { product_id: product.id, position, label, price_cents: price ?? null, member_price_cents: memberPrice ?? null };
    }));
    if (sizes.length > 0) await knex("product_sizes").insert(sizes);

    const items = PRODUCTS.flatMap((product) =>
        (product.items ?? []).map((description, position) => ({ product_id: product.id, position, description })));
    if (items.length > 0) await knex("product_items").insert(items);
}
