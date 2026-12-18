import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { normalizeCourse } from "../../utils/courses";
import { internalBoards, organizationBoards, palette, readableTextColor, siteCode, slug, type BoardPosition } from "./view";

let nextId = 1;
function p(role: BoardPosition["role"], nickname: string, director_area: string | null = null, started_on = "2026-01-01"): BoardPosition {
    return { id: nextId++, role, nickname, director_area, started_on, course: null, profile_photo_url: null };
}

const summary = (boards: ReturnType<typeof organizationBoards>) =>
    boards.map((b) => [b.grupo, b.nome, b.membros.map((m) => m.apelido)]);

describe("site codes and slugs", () => {
    it("prefers site_code, otherwise drops AAA", () => {
        assert.equal(siteCode({ short_name: "AAAFEE", site_code: "FEEC" }), "FEEC");
        assert.equal(siteCode({ short_name: "AAAFEA", site_code: null }), "FEA");
        assert.equal(siteCode({ short_name: "LEU", site_code: null }), "LEU");
    });
    it("matches the team ids of the site", () => {
        assert.equal(slug("Vôlei Masculino"), "volei-masculino");
        assert.equal(slug("Tênis de Mesa"), "tenis-de-mesa");
    });
});

describe("normalizeCourse", () => {
    it("drops the Engenharia prefix", () => {
        for (const text of ["Elétrica", "Engenharia Elétrica", " engenharia  Elétrica ", "Eng. Elétrica"])
            assert.equal(normalizeCourse(text), "Elétrica");
        assert.equal(normalizeCourse("Engenharia de Controle e Automação"), "Controle e Automação");
    });
});

describe("palette", () => {
    it("takes the colors from the gradient and picks readable text", () => {
        assert.deepEqual(palette({ gradient: "linear-gradient(135deg, #123a7a 0%, #0a1f44 100%)", accent_color: null }), {
            primaria: "#123a7a", secundaria: "#0a1f44", textoSobrePrimaria: "#ffffff", gradiente: "linear-gradient(135deg, #123a7a 0%, #0a1f44 100%)",
        });
        assert.equal(readableTextColor(["#ffe066", "#f2c200"]), "#0e0e0e");
    });
});

describe("boards", () => {
    it("groups the LEU by presidency, area and council, and hides members and students", () => {
        const boards = organizationBoards("LEU", [
            p("aluno", "Aluno"), p("membro", "Membro"), p("conselheiro", "Conselheiro"),
            p("diretor", "Zeca", "Zeladoria"), p("diretor", "Mkt", "Marketing"),
            p("diretor", "Bia", "Esportes"), p("diretor", "Ana", "esportes "),
            p("vice", "Vice"), p("presidente", "Presi"),
        ]);
        assert.deepEqual(summary(boards), [
            ["diretoria", "Presidência", ["Presi", "Vice"]],
            ["diretoria", "Esportes", ["Ana", "Bia"]],
            ["diretoria", "Marketing", ["Mkt"]],
            ["diretoria", "Zeladoria", ["Zeca"]],
            ["conselho", "Conselho", ["Conselheiro"]],
        ]);
        assert.deepEqual(boards.map((b) => b.ordem), [0, 1, 2, 3, 4]);
    });
    it("uses the year of the newest member and handles an empty board", () => {
        assert.equal(organizationBoards("FEA", [p("presidente", "A", null, "2025-03-01"), p("vice", "B", null, "2026-01-01")])[0].ano, 2026);
        assert.deepEqual(organizationBoards("FEA", []), []);
    });
    it("builds the Diretoria Interna from presidents and vices only", () => {
        assert.deepEqual(summary(internalBoards([
            { short_name: "AAAFEA", positions: [p("vice", "V"), p("presidente", "P"), p("diretor", "D", "Esportes")] },
            { short_name: "AAAXD", positions: [p("diretor", "X", "Esportes")] },
        ])), [["diretoria_interna", "AAAFEA", ["P", "V"]]]);
    });
});
