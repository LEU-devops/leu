import assert from "node:assert/strict";
import { describe, it } from "node:test";
import type { EventOwnerRef } from "../calendar/visibility";
import {
    anonymousProductViewer,
    canBuy,
    canManageProducts,
    canViewProduct,
    compareShowcase,
    isProductsArea,
    priceRange,
    type ProductViewer,
    saleState,
    type ShowcaseEntry,
} from "./rules";

const LEU = 1;
const FEE = 7;
const FEA = 5;
const FEE_VOLEI = 10;
const FEA_FUTSAL = 11;

const leu: EventOwnerRef = { organizationId: LEU };
const fee: EventOwnerRef = { organizationId: FEE };
const fea: EventOwnerRef = { organizationId: FEA };
const feeVolei: EventOwnerRef = { teamId: FEE_VOLEI, teamOrganizationId: FEE };
const feaFutsal: EventOwnerRef = { teamId: FEA_FUTSAL, teamOrganizationId: FEA };

function viewer(changes: Partial<Record<keyof ProductViewer, unknown>> = {}): ProductViewer {
    const base = anonymousProductViewer(LEU);
    const toSet = (value: unknown) => (Array.isArray(value) ? new Set<number>(value) : value);
    return Object.fromEntries(
        Object.entries({ ...base, ...changes }).map(([key, value]) => [key, toSet(value)]),
    ) as unknown as ProductViewer;
}

describe("canManageProducts", () => {
    it("lets the presidency and diretores de Produtos of the organization manage", () => {
        assert.equal(canManageProducts(viewer({ productOrgIds: [FEE] }), fee), true);
        assert.equal(canManageProducts(viewer({ productOrgIds: [FEA] }), fee), false);
    });

    it("lets only the DMs manage a team's products, not the team's organization", () => {
        assert.equal(canManageProducts(viewer({ dmTeamIds: [FEE_VOLEI] }), feeVolei), true);
        assert.equal(canManageProducts(viewer({ productOrgIds: [FEE] }), feeVolei), false);
        assert.equal(canManageProducts(viewer({ dmTeamIds: [FEE_VOLEI] }), feaFutsal), false);
        assert.equal(canManageProducts(viewer({ rosterTeamIds: [FEE_VOLEI] }), feeVolei), false);
    });

    it("lets the LEU presidency moderate everything", () => {
        const presidency = viewer({ isLeuPresidency: true });
        for (const owner of [leu, fee, feeVolei]) assert.equal(canManageProducts(presidency, owner), true);
    });

    it("lets anonymous visitors manage nothing", () => {
        assert.equal(canManageProducts(viewer(), leu), false);
    });
});

describe("canViewProduct", () => {
    it("shows published products to everyone and drafts or archived ones to managers only", () => {
        assert.equal(canViewProduct(viewer(), fee, "publicado"), true);
        assert.equal(canViewProduct(viewer(), fee, "rascunho"), false);
        assert.equal(canViewProduct(viewer(), fee, "arquivado"), false);
        assert.equal(canViewProduct(viewer({ productOrgIds: [FEE] }), fee, "rascunho"), true);
    });
});

describe("isProductsArea", () => {
    it("ignores case and spaces", () => {
        assert.equal(isProductsArea(" Produtos "), true);
        assert.equal(isProductsArea("produtos"), true);
        assert.equal(isProductsArea("Marketing"), false);
        assert.equal(isProductsArea(null), false);
    });
});

describe("saleState", () => {
    const now = "2026-11-23T15:00:00.000Z";
    const before = "2026-11-20T15:00:00.000Z";
    const after = "2026-11-30T15:00:00.000Z";
    const end = (at: string, cancelled = false) => ({ at, cancelled });

    it("is on sale without a window", () => {
        assert.equal(saleState(false, null, null, now), "disponivel");
    });

    it("follows the window", () => {
        assert.equal(saleState(false, end(after), null, now), "em_breve");
        assert.equal(saleState(false, end(after), end("2026-12-05T15:00:00.000Z"), now), "em_breve");
        assert.equal(saleState(false, end(before), null, now), "aberta");
        assert.equal(saleState(false, end(before), end(after), now), "aberta");
        assert.equal(saleState(false, end(before), end(now), now), "encerrada");
        assert.equal(saleState(false, null, end(after), now), "aberta");
        assert.equal(saleState(false, null, end(before), now), "encerrada");
    });

    it("puts sold out above everything", () => {
        assert.equal(saleState(true, end(before), end(after), now), "esgotado");
        assert.equal(saleState(true, null, null, now), "esgotado");
    });

    it("calls the sales off when the opening is cancelled and ignores a cancelled closing", () => {
        assert.equal(saleState(false, end(after, true), end(after), now), "cancelada");
        assert.equal(saleState(false, end(before), end(before, true), now), "aberta");
        assert.equal(saleState(false, null, end(before, true), now), "disponivel");
    });

    it("shows the buy button only while the sales are on", () => {
        assert.deepEqual(
            (["disponivel", "em_breve", "aberta", "encerrada", "cancelada", "esgotado"] as const).filter(canBuy),
            ["disponivel", "aberta"],
        );
    });
});

describe("priceRange", () => {
    it("uses the product's prices without sizes", () => {
        assert.deepEqual(priceRange(5000, 4000, []), { min_cents: 5000, max_cents: 5000, member_min_cents: 4000 });
        assert.deepEqual(priceRange(5000, null, []), { min_cents: 5000, max_cents: 5000, member_min_cents: null });
    });

    it("falls back to the product's prices for sizes without their own", () => {
        const sizes = [
            { price_cents: null, member_price_cents: null },
            { price_cents: 6000, member_price_cents: 5000 },
        ];
        assert.deepEqual(priceRange(5000, 4500, sizes), { min_cents: 5000, max_cents: 6000, member_min_cents: 4500 });
    });

    it("takes the member price of a size even when the product has none", () => {
        const sizes = [{ price_cents: null, member_price_cents: null }, { price_cents: 7000, member_price_cents: 6500 }];
        assert.deepEqual(priceRange(5000, null, sizes), { min_cents: 5000, max_cents: 7000, member_min_cents: 6500 });
    });
});

describe("compareShowcase", () => {
    const entry = (owner: EventOwnerRef, state: ShowcaseEntry["state"], name: string): ShowcaseEntry => ({ owner, state, name });
    const sort = (v: ProductViewer, entries: ShowcaseEntry[]) =>
        [...entries].sort((a, b) => compareShowcase(v, a, b)).map((e) => e.name);

    it("puts the LEU, then the viewer's AAA, then the viewer's teams, then the rest", () => {
        const entries = [
            entry(fea, "disponivel", "FEA"),
            entry(feeVolei, "disponivel", "Vôlei"),
            entry(fee, "disponivel", "FEE"),
            entry(leu, "disponivel", "LEU"),
        ];
        assert.deepEqual(sort(viewer({ affiliatedOrgIds: [FEE], rosterTeamIds: [FEE_VOLEI] }), entries), ["LEU", "FEE", "Vôlei", "FEA"]);
        assert.deepEqual(sort(viewer(), entries), ["LEU", "FEA", "FEE", "Vôlei"]);
    });

    it("sends products whose sales are over to the end, whoever owns them", () => {
        const entries = [entry(leu, "encerrada", "LEU antigo"), entry(fea, "aberta", "FEA"), entry(leu, "esgotado", "LEU esgotado")];
        assert.deepEqual(sort(viewer(), entries), ["FEA", "LEU antigo", "LEU esgotado"]);
    });

    it("puts open sales before upcoming ones before permanent ones for the same owner", () => {
        const entries = [entry(leu, "disponivel", "A"), entry(leu, "em_breve", "B"), entry(leu, "aberta", "C")];
        assert.deepEqual(sort(viewer(), entries), ["C", "B", "A"]);
    });
});
