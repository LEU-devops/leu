import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { confirmationText, noticeFields, noticeSubject } from "./mail";
import { parseContact, type ContactInput } from "./validation";

const base = { nome: "Ana", email: "ana@exemplo.com", mensagem: "Quero conversar sobre patrocínio da liga.", consentimento: true };

/** The clean input of a body that must be valid. */
function valid(body: Record<string, unknown>): ContactInput {
    const result = parseContact({ ...base, ...body });
    assert.ok("input" in result, JSON.stringify(result));
    return result.input;
}
/** The names of the wrong fields of a body that must be refused. */
function wrong(body: Record<string, unknown>): string[] {
    const result = parseContact({ ...base, ...body });
    assert.ok("errors" in result, "the body was accepted");
    return Object.keys(result.errors).sort();
}

describe("parseContact", () => {
    it("accepts a sponsorship message and keeps only the fields of the subject", () => {
        const input = valid({ assunto: "patrocinio", interesses: ["Patrocínio"], empresa: "Acme", curso: "Elétrica" });
        assert.equal(input.empresa, "Acme");
        assert.equal(input.curso, null);
        assert.deepEqual(input.interesses, ["Patrocínio"]);
    });

    it("accepts every topic of the form", () => {
        for (const topic of ["Patrocínio", "Parceria"]) assert.deepEqual(valid({ assunto: "patrocinio", interesses: [topic], empresa: "Acme" }).interesses, [topic]);
        for (const topic of ["Eventos", "Projeto social", "Dúvidas"]) assert.deepEqual(valid({ assunto: "outros", interesses: [topic] }).interesses, [topic]);
    });

    it("requires one topic, and only one", () => {
        assert.deepEqual(wrong({ assunto: "outros" }), ["interesses"]);
        assert.deepEqual(wrong({ assunto: "outros", interesses: ["Eventos", "Dúvidas"] }), ["interesses"]);
    });

    it("refuses the options the form no longer has, instead of dropping them", () => {
        for (const old of ["Copa Eng", "Copa Bixe", "JubiLEU", "TUSCA", "Produtos e uniformes", "Benefícios para alunos (Club LEU)", "Ainda não sei"])
            assert.deepEqual(wrong({ assunto: "patrocinio", interesses: [old], empresa: "Acme" }), ["interesses"]);
        assert.deepEqual(wrong({ assunto: "patrocinio", interesses: ["Parceria", "TUSCA"], empresa: "Acme" }), ["interesses"]);
    });

    it("requires the company only for Patrocínio and Parceria", () => {
        assert.deepEqual(wrong({ assunto: "patrocinio", interesses: ["Patrocínio"] }), ["empresa"]);
        assert.deepEqual(wrong({ assunto: "patrocinio", interesses: ["Parceria"], empresa: "  " }), ["empresa"]);
        assert.equal(valid({ assunto: "outros", interesses: ["Eventos"] }).empresa, null);
    });

    it("keeps the company and the phone of any topic when they are filled", () => {
        const input = valid({ assunto: "outros", interesses: ["Projeto social"], empresa: "Instituto", telefone: "19 99999-0000" });
        assert.equal(input.empresa, "Instituto");
        assert.equal(input.telefone, "19 99999-0000");
    });

    it("saves the subject written in Outro assunto, in one line, and requires it", () => {
        assert.deepEqual(valid({ assunto: "outros", interesses: ["Outro assunto"], assuntoLivre: " Entrevista\r\npara  o jornal " }).interesses, ["Outro assunto: Entrevista para o jornal"]);
        assert.deepEqual(wrong({ assunto: "outros", interesses: ["Outro assunto"] }), ["assuntoLivre"]);
        assert.deepEqual(valid({ assunto: "outros", interesses: ["Dúvidas"], assuntoLivre: "sobra" }).interesses, ["Dúvidas"]);
    });

    it("has no minimum size for the message, but it cannot be empty", () => {
        assert.equal(valid({ assunto: "outros", interesses: ["Dúvidas"], mensagem: "Oi" }).mensagem, "Oi");
        assert.deepEqual(wrong({ assunto: "outros", interesses: ["Dúvidas"], mensagem: "  " }), ["mensagem"]);
    });

    it("explains each wrong field", () => {
        const result = parseContact({ assunto: "patrocinio", interesses: ["Parceria"], nome: "", email: "x", mensagem: "", consentimento: false });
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

describe("e-mails", () => {
    const partnership = () => valid({ assunto: "patrocinio", interesses: ["Parceria"], empresa: "Acme" });
    const other = () => valid({ assunto: "outros", interesses: ["Outro assunto"], assuntoLivre: "Entrevista" });

    it("puts the topic and the company in the title of the notice, or the name when there is no company", () => {
        assert.equal(noticeSubject(partnership()), "[Site LEU] Parceria – Acme");
        assert.equal(noticeSubject(valid({ assunto: "outros", interesses: ["Dúvidas"] })), "[Site LEU] Dúvidas – Ana");
        assert.equal(noticeSubject(other()), "[Site LEU] Outro assunto: Entrevista – Ana");
    });

    it("keeps the title of the subjects that have no topic", () => {
        assert.equal(noticeSubject(valid({ assunto: "aluno", interesses: ["Copas"] })), "[Site LEU] Sou aluno ou calouro – Ana");
        assert.equal(noticeSubject(valid({ assunto: "liga", instituicao: "AAAFEE" })), "[Site LEU] Atléticas e outras ligas – Ana");
    });

    it("shows the topic once in the notice", () => {
        const fields = noticeFields(partnership());
        assert.deepEqual(fields.filter(([, value]) => value === "Parceria"), [["Assunto", "Parceria"]]);
        assert.ok(fields.some(([label, value]) => label === "Empresa ou entidade" && value === "Acme"));
    });

    it("never sends text written by the visitor in the confirmation", () => {
        assert.match(confirmationText(partnership()), /sobre Parceria\./);
        assert.doesNotMatch(confirmationText(other()), /Entrevista/);
    });
});
