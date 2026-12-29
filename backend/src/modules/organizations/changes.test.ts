import assert from "node:assert/strict";
import test from "node:test";

import { canChangePosition, managesPresidencyOf, type HeldPosition, type Period } from "./permissions";

const LEU = 1;
const FEE = 5;
const KI = 7;

const held = (role: HeldPosition["role"], area: string | null = null, organization_id = FEE): HeldPosition =>
    ({ role, director_area: area, organization_id, kind: organization_id === LEU ? "leu" : "atletica" });
const now = (role: Period["role"], area: string | null = null): Period => ({ role, director_area: area, ended_on: null });
const past = (role: Period["role"], area: string | null = null): Period => ({ role, director_area: area, ended_on: "2025-12-31" });

const secretary = { email: "sec@leu.test", held: [held("diretor", " Secretaria ")] };
const president = { email: "pres@leu.test", held: [held("presidente")] };
const vice = { email: "vice@leu.test", held: [held("vice")] };

const other = (before: Period | null, after: Period | null) => ({ email: "outra@leu.test", before, after });
const own = (actor: { email: string }, before: Period | null, after: Period | null) => ({ email: actor.email, before, after });

test("the presidency of the organization or of the LEU manages its presidency", () => {
    assert.equal(managesPresidencyOf(held("presidente"), FEE), true);
    assert.equal(managesPresidencyOf(held("vice"), FEE), true);
    assert.equal(managesPresidencyOf(held("vice", null, LEU), FEE), true);
    assert.equal(managesPresidencyOf(held("diretor", "Secretaria"), FEE), false);
    assert.equal(managesPresidencyOf(held("diretor", "Secretaria", LEU), FEE), false);
    assert.equal(managesPresidencyOf(held("presidente"), KI), false);
});

test("the Secretaria manages the common positions", () => {
    for (const [before, after] of [
        [null, now("membro")],
        [now("membro"), now("diretor", "Esportes")],
        [now("diretor", "Marketing"), null],
        [past("conselheiro"), null],
    ])
        assert.equal(canChangePosition(secretary, FEE, other(before, after)), true);
});

test("the Secretaria does not give, change or remove presidents, vices and secretaries, in the current or in past periods", () => {
    for (const position of [now("presidente"), now("vice"), now("diretor", "secretaria"), past("presidente"), past("vice")]) {
        assert.equal(canChangePosition(secretary, FEE, other(null, position)), false, "gives");
        assert.equal(canChangePosition(secretary, FEE, other(now("membro"), position)), false, "promotes");
        assert.equal(canChangePosition(secretary, FEE, other(position, now("membro"))), false, "demotes");
        assert.equal(canChangePosition(secretary, FEE, other(position, null)), false, "removes");
        assert.equal(canChangePosition(secretary, FEE, other(position, { ...position, ended_on: "2026-01-01" })), false, "ends");
    }
    const ofTheLeu = { email: secretary.email, held: [held("diretor", "Secretaria", LEU)] };
    assert.equal(canChangePosition(ofTheLeu, FEE, other(now("presidente"), null)), false);
});

test("the presidency gives, changes and removes every position of others", () => {
    for (const actor of [president, vice, { email: "leu@leu.test", held: [held("presidente", null, LEU)] }]) {
        assert.equal(canChangePosition(actor, FEE, other(null, now("presidente"))), true);
        assert.equal(canChangePosition(actor, FEE, other(now("presidente"), now("membro"))), true);
        assert.equal(canChangePosition(actor, FEE, other(now("diretor", "Secretaria"), null)), true);
    }
});

test("nobody raises their own position, not even the presidency", () => {
    assert.equal(canChangePosition(vice, FEE, own(vice, now("vice"), now("presidente"))), false);
    assert.equal(canChangePosition(secretary, FEE, own(secretary, now("diretor", "Secretaria"), now("vice"))), false);
    const ofTheLeu = { email: "x@leu.test", held: [held("presidente", null, LEU)] };
    assert.equal(canChangePosition(ofTheLeu, FEE, own(ofTheLeu, null, now("presidente"))), false);
    assert.equal(canChangePosition(ofTheLeu, FEE, own(ofTheLeu, null, now("membro"))), false);
    // Reopening an old period is getting the position back.
    assert.equal(canChangePosition(vice, FEE, own(vice, past("presidente"), now("presidente"))), false);
    // Another area at the same level carries other permissions.
    assert.equal(canChangePosition(secretary, FEE, own(secretary, now("diretor", "Secretaria"), now("diretor", "Esportes"))), false);
});

test("anyone who manages positions can lower or leave their own", () => {
    assert.equal(canChangePosition(president, FEE, own(president, now("presidente"), now("vice"))), true);
    assert.equal(canChangePosition(president, FEE, own(president, now("presidente"), null)), true);
    assert.equal(canChangePosition(secretary, FEE, own(secretary, now("diretor", "Secretaria"), now("membro"))), true);
    assert.equal(canChangePosition(secretary, FEE, own(secretary, now("diretor", "Secretaria"), past("diretor", "Secretaria"))), true);
});

test("leaving does not let anyone write another position in the history", () => {
    assert.equal(canChangePosition(secretary, FEE, own(secretary, now("diretor", "Secretaria"), past("presidente"))), false);
});

test("being a student of the AAA is not a position", () => {
    assert.equal(canChangePosition(president, FEE, own(president, null, now("aluno"))), true);
});

test("who does not manage the organization changes nothing in it", () => {
    for (const actor of [{ email: "a@leu.test", held: [] }, { email: "b@leu.test", held: [held("diretor", "Esportes")] }, { email: "c@leu.test", held: [held("presidente", null, KI)] }])
        assert.equal(canChangePosition(actor, FEE, other(null, now("membro"))), false);
});
