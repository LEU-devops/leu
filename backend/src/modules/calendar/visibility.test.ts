import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { anonymousViewer, applicableAudiences, canManageEvent, canManageOwner, canRemoveOwner, canViewEvent, type EventOwnerRef, type Viewer } from "./visibility";

const LEU = 1;
const FEE = 7;
const FEA = 5;
const KI = 2;
const FEE_VOLEI = 10;
const FEA_FUTSAL = 11;

const fee: EventOwnerRef = { organizationId: FEE };
const leu: EventOwnerRef = { organizationId: LEU };
const feeVolei: EventOwnerRef = { teamId: FEE_VOLEI, teamOrganizationId: FEE };
const feaFutsal: EventOwnerRef = { teamId: FEA_FUTSAL, teamOrganizationId: FEA };

function viewer(changes: Partial<Record<keyof Viewer, unknown>> = {}): Viewer {
    const base = anonymousViewer(LEU);
    const toSet = (value: unknown) => (Array.isArray(value) ? new Set<number>(value) : value);
    return Object.fromEntries(
        Object.entries({ ...base, ...changes }).map(([key, value]) => [key, toSet(value)]),
    ) as unknown as Viewer;
}

describe("canManageEvent", () => {
    it("lets the board of an owner organization manage", () => {
        assert.equal(canManageEvent(viewer({ boardOrgIds: [FEE] }), [fee]), true);
        assert.equal(canManageEvent(viewer({ boardOrgIds: [FEA] }), [fee]), false);
    });

    it("does not let management outside the board (membro, conselheiro) manage", () => {
        assert.equal(canManageEvent(viewer({ managementOrgIds: [FEE] }), [fee]), false);
    });

    it("lets DMs and the board of the team's organization manage team events", () => {
        assert.equal(canManageEvent(viewer({ dmTeamIds: [FEE_VOLEI] }), [feeVolei]), true);
        assert.equal(canManageEvent(viewer({ boardOrgIds: [FEE] }), [feeVolei]), true);
        assert.equal(canManageEvent(viewer({ rosterTeamIds: [FEE_VOLEI] }), [feeVolei]), false);
        assert.equal(canManageEvent(viewer({ dmTeamIds: [FEE_VOLEI] }), [feaFutsal]), false);
    });

    it("lets the LEU presidency moderate any event", () => {
        assert.equal(canManageEvent(viewer({ isLeuPresidency: true }), [fee]), true);
        assert.equal(canManageOwner(viewer({ isLeuPresidency: true }), feaFutsal), true);
    });

    it("does not give the rest of the LEU board power over AAA events", () => {
        assert.equal(canManageEvent(viewer({ boardOrgIds: [LEU] }), [fee]), false);
        assert.equal(canManageEvent(viewer({ boardOrgIds: [LEU] }), [leu]), true);
    });

    it("lets any owner of a partnership manage", () => {
        assert.equal(canManageEvent(viewer({ dmTeamIds: [FEA_FUTSAL] }), [fee, feaFutsal]), true);
    });
});

describe("canViewEvent", () => {
    it("always shows the event to its managers and the LEU presidency", () => {
        assert.equal(canViewEvent(viewer({ boardOrgIds: [FEE] }), [fee], []), true);
        assert.equal(canViewEvent(viewer({ isLeuPresidency: true }), [fee], []), true);
        assert.equal(canViewEvent(viewer({ managementOrgIds: [FEE] }), [fee], []), false);
    });

    it("shows public events to anonymous visitors", () => {
        assert.equal(canViewEvent(anonymousViewer(LEU), [fee], ["publico"]), true);
        assert.equal(canViewEvent(anonymousViewer(LEU), [fee], ["gestao", "filiados"]), false);
    });

    it("gestao: any position in an owner organization", () => {
        assert.equal(canViewEvent(viewer({ managementOrgIds: [FEE] }), [fee], ["gestao"]), true);
        assert.equal(canViewEvent(viewer({ managementOrgIds: [FEA] }), [fee], ["gestao"]), false);
    });

    it("filiados: students of an owner AAA", () => {
        assert.equal(canViewEvent(viewer({ affiliatedOrgIds: [FEE] }), [fee], ["filiados"]), true);
        assert.equal(canViewEvent(viewer({ affiliatedOrgIds: [FEA] }), [fee], ["filiados"]), false);
    });

    it("elenco: athletes of an owner team", () => {
        assert.equal(canViewEvent(viewer({ rosterTeamIds: [FEE_VOLEI] }), [feeVolei], ["elenco"]), true);
        assert.equal(canViewEvent(viewer({ affiliatedOrgIds: [FEE] }), [feeVolei], ["elenco"]), false);
    });

    it("gestao_leu: any position in the LEU", () => {
        assert.equal(canViewEvent(viewer({ managementOrgIds: [LEU] }), [fee], ["gestao_leu"]), true);
        assert.equal(canViewEvent(viewer({ managementOrgIds: [FEA] }), [fee], ["gestao_leu"]), false);
    });

    it("presidencia_aaas: presidency of an AAA that does not own the event", () => {
        assert.equal(canViewEvent(viewer({ presidencyOrgIds: [FEA] }), [fee], ["presidencia_aaas"]), true);
        assert.equal(canViewEvent(viewer({ presidencyOrgIds: [LEU] }), [fee], ["presidencia_aaas"]), false);
        assert.equal(canViewEvent(viewer({ managementOrgIds: [FEA] }), [fee], ["presidencia_aaas"]), false);
    });

    it("gestao_aaas: management of another AAA, the team's own AAA excluded", () => {
        assert.equal(canViewEvent(viewer({ managementOrgIds: [KI] }), [fee], ["gestao_aaas"]), true);
        assert.equal(canViewEvent(viewer({ managementOrgIds: [FEE] }), [feeVolei], ["gestao_aaas"]), false);
    });
});

describe("applicableAudiences", () => {
    it("offers gestao and filiados to an AAA, not elenco", () => {
        assert.deepEqual(applicableAudiences([fee], LEU), ["gestao", "filiados", "gestao_leu", "presidencia_aaas", "gestao_aaas", "publico"]);
    });

    it("offers neither filiados nor gestao_leu to the LEU", () => {
        assert.deepEqual(applicableAudiences([leu], LEU), ["gestao", "presidencia_aaas", "gestao_aaas", "publico"]);
    });

    it("offers elenco to a team, not gestao or filiados", () => {
        assert.deepEqual(applicableAudiences([feeVolei], LEU), ["elenco", "gestao_leu", "presidencia_aaas", "gestao_aaas", "publico"]);
    });

    it("joins the options of mixed partners", () => {
        assert.deepEqual(applicableAudiences([fee, feaFutsal], LEU), ["gestao", "filiados", "elenco", "gestao_leu", "presidencia_aaas", "gestao_aaas", "publico"]);
    });
});

describe("canRemoveOwner", () => {
    const accepted = (ref: EventOwnerRef) => ({ ref, status: "aceito" as const });
    const pending = (ref: EventOwnerRef) => ({ ref, status: "pendente" as const });

    it("lets an accepted owner leave, but not the last one", () => {
        assert.equal(canRemoveOwner(viewer({ boardOrgIds: [FEE] }), [accepted(fee), accepted(leu)], accepted(fee)), true);
        assert.equal(canRemoveOwner(viewer({ boardOrgIds: [FEE] }), [accepted(fee)], accepted(fee)), false);
    });

    it("does not let one partner remove another", () => {
        assert.equal(canRemoveOwner(viewer({ boardOrgIds: [FEE] }), [accepted(fee), accepted(leu)], accepted(leu)), false);
        assert.equal(canRemoveOwner(viewer({ isLeuPresidency: true }), [accepted(fee), accepted(leu)], accepted(fee)), true);
    });

    it("lets the event's managers withdraw an invitation and the invited party drop it", () => {
        assert.equal(canRemoveOwner(viewer({ boardOrgIds: [FEE] }), [accepted(fee), pending(feaFutsal)], pending(feaFutsal)), true);
        assert.equal(canRemoveOwner(viewer({ dmTeamIds: [FEA_FUTSAL] }), [accepted(fee), pending(feaFutsal)], pending(feaFutsal)), true);
        assert.equal(canRemoveOwner(viewer({ boardOrgIds: [KI] }), [accepted(fee), pending(feaFutsal)], pending(feaFutsal)), false);
    });
});
