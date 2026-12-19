import assert from "node:assert/strict";
import { describe, it } from "node:test";

import type { OrganizationRole } from "../../types/organizations";
import { managesIdentityOf, managesMembersOf, type HeldPosition } from "./permissions";

const LEU = 1;
const FEA = 2;
const FEE = 3;

const at = (organization_id: number, role: OrganizationRole, director_area: string | null = null): HeldPosition =>
    ({ organization_id, kind: organization_id === LEU ? "leu" : "atletica", role, director_area });

describe("managesMembersOf", () => {
    it("lets the presidency and the secretaries manage their own organization only", () => {
        for (const position of [at(FEA, "presidente"), at(FEA, "vice"), at(FEA, "diretor", " secretaria ")]) {
            assert.equal(managesMembersOf(position, FEA), true);
            assert.equal(managesMembersOf(position, FEE), false);
            assert.equal(managesMembersOf(position, LEU), false);
        }
    });

    it("lets the LEU's presidency and secretaries manage every organization", () => {
        for (const position of [at(LEU, "presidente"), at(LEU, "vice"), at(LEU, "diretor", "Secretaria")])
            for (const id of [LEU, FEA, FEE])
                assert.equal(managesMembersOf(position, id), true);
    });

    it("gives nothing to the other positions", () => {
        for (const position of [at(LEU, "diretor", "Esportes"), at(LEU, "membro"), at(FEA, "diretor", "Esportes"), at(FEA, "diretor"), at(FEA, "conselheiro"), at(FEA, "membro"), at(FEA, "aluno")])
            assert.equal(managesMembersOf(position, FEA), false);
    });
});

describe("managesIdentityOf", () => {
    it("lets the presidency and the marketing directors edit their own organization only", () => {
        for (const position of [at(FEA, "presidente"), at(FEA, "vice"), at(FEA, "diretor", " marketing ")]) {
            assert.equal(managesIdentityOf(position, FEA), true);
            assert.equal(managesIdentityOf(position, FEE), false);
            assert.equal(managesIdentityOf(position, LEU), false);
        }
    });

    it("lets the LEU's presidency and marketing directors edit every organization", () => {
        for (const position of [at(LEU, "presidente"), at(LEU, "vice"), at(LEU, "diretor", "Marketing")])
            for (const id of [LEU, FEA, FEE])
                assert.equal(managesIdentityOf(position, id), true);
    });

    it("gives nothing to the other positions", () => {
        for (const position of [at(LEU, "diretor", "Secretaria"), at(LEU, "membro"), at(FEA, "diretor", "Secretaria"), at(FEA, "diretor"), at(FEA, "conselheiro"), at(FEA, "membro"), at(FEA, "aluno")])
            assert.equal(managesIdentityOf(position, FEA), false);
    });
});
