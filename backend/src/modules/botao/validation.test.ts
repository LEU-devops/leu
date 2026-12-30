import assert from "node:assert/strict";
import { describe, it } from "node:test";
import type { Mesa, Retrato } from "../../types/botao";
import { acabou, parseAtletica, parseLance, podeJogar } from "./validation";

const depois: Retrato = { pecas: Array.from({ length: 11 }, (_, i) => [100 + i * 90, 320]), vez: 0, placar: [0, 0], ultimo: [4, 9] };
const corpo = { n: 1, peca: 9, vx: -900.5, vy: 12, depois };
const nova: Mesa = { rodada: 1, saida: 1, lance: null };
const lance = (muda: object = {}) => {
    const lido = parseLance({ ...corpo, ...muda });
    assert.ok(lido, "the flick was refused");
    return lido;
};

describe("parseLance", () => {
    it("keeps only the fields of the flick", () => {
        const lido = parseLance({ ...corpo, chave: "x", nome: "Ana", depois: { ...depois, nome: "Ana" } });
        assert.deepEqual(lido, corpo);
    });

    it("refuses what no browser would send", () => {
        const errados = [
            null, "x", {}, { ...corpo, n: 0 }, { ...corpo, peca: 10 }, { ...corpo, peca: 1.5 }, { ...corpo, vx: 1700 }, { ...corpo, vy: "12" }, { ...corpo, vx: NaN },
            { ...corpo, depois: undefined }, { ...corpo, depois: { ...depois, vez: 2 } }, { ...corpo, depois: { ...depois, placar: [3, 0] } }, { ...corpo, depois: { ...depois, ultimo: [4, 10] } },
            { ...corpo, depois: { ...depois, pecas: depois.pecas.slice(1) } }, { ...corpo, depois: { ...depois, pecas: depois.pecas.map(() => [5000, 0]) } },
        ];
        for (const errado of errados) assert.equal(parseLance(errado), null, JSON.stringify(errado));
    });
});

describe("parseAtletica", () => {
    it("reads only a nickname", () => {
        assert.equal(parseAtletica("feagri"), "feagri");
        for (const errado of [undefined, null, 1, "", "F", "FEEC", "fe ec", "<b>", "a".repeat(13), ["feec"], {}]) assert.equal(parseAtletica(errado), null);
    });
});

describe("podeJogar", () => {
    it("only lets the side of the turn flick, with a button of its own", () => {
        assert.equal(podeJogar(nova, 1, lance()), true);
        assert.equal(podeJogar(nova, 0, lance({ peca: 4 })), false);
        assert.equal(podeJogar(nova, 1, lance({ peca: 4 })), false);
        const mesa = { ...nova, lance: lance() };
        assert.equal(podeJogar(mesa, 0, lance({ n: 2, peca: 0 })), true);
        assert.equal(podeJogar(mesa, 1, lance({ n: 2 })), false);
    });

    it("refuses a flick out of order", () => {
        assert.equal(podeJogar(nova, 1, lance({ n: 2 })), false);
        assert.equal(podeJogar({ ...nova, lance: lance() }, 0, lance({ n: 1, peca: 0 })), false);
    });

    it("accepts one goal at a time, also an own goal, and nothing after the end", () => {
        const com = (placar: [number, number]) => ({ depois: { ...depois, placar } });
        assert.equal(podeJogar(nova, 1, lance(com([0, 1]))), true);
        assert.equal(podeJogar(nova, 1, lance(com([1, 0]))), true);
        assert.equal(podeJogar(nova, 1, lance(com([1, 1]))), false);
        assert.equal(podeJogar(nova, 1, lance(com([0, 2]))), false);
        const fim: Mesa = { ...nova, lance: lance(com([0, 2])) };
        assert.equal(acabou(fim), true);
        assert.equal(podeJogar(fim, 0, lance({ n: 2, peca: 0, ...com([0, 2]) })), false);
    });
});
