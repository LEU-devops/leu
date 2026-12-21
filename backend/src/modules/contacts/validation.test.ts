import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { noticeSubject } from "./mail";
import { parseContact } from "./validation";

const base = { nome: "Ana", email: "ana@exemplo.com", mensagem: "Quero conversar sobre patrocínio da liga.", consentimento: true };

describe("parseContact", () => {
    it("accepts a sponsorship message and keeps only the fields of the subject", () => {
        const result = parseContact({ ...base, assunto: "patrocinio", empresa: "Acme", curso: "Elétrica", interesses: ["TUSCA", "Inventado"] });
        assert.ok("input" in result);
        assert.equal(result.input.empresa, "Acme");
        assert.equal(result.input.curso, null);
        assert.deepEqual(result.input.interesses, ["TUSCA"]);
    });

    it("explains each wrong field", () => {
        const result = parseContact({ assunto: "patrocinio", nome: "", email: "x", mensagem: "curta", consentimento: false });
        assert.ok("errors" in result);
        assert.deepEqual(Object.keys(result.errors).sort(), ["consentimento", "email", "empresa", "mensagem", "nome"]);
    });

    it("requires the institution for atléticas e ligas", () => {
        const result = parseContact({ ...base, assunto: "liga" });
        assert.ok("errors" in result && result.errors.instituicao);
    });

    it("rejects an unknown subject", () => {
        const result = parseContact({ ...base, assunto: "x" });
        assert.ok("errors" in result && result.errors.assunto);
    });
});

describe("noticeSubject", () => {
    it("uses the company when there is one, else the name", () => {
        const input = (parseContact({ ...base, assunto: "patrocinio", empresa: "Acme" }) as { input: Parameters<typeof noticeSubject>[0] }).input;
        assert.equal(noticeSubject(input), "[Site LEU] Patrocínio e parcerias – Acme");
        assert.equal(noticeSubject({ ...input, empresa: null }), "[Site LEU] Patrocínio e parcerias – Ana");
    });
});
