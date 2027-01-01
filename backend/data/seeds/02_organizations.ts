import { organization_positions, organizations } from "../../src/db/schema";
import { db } from "../../src/services/db";
import { ORG, ORGANIZATIONS } from "../catalog";
import { email, type PersonKey, syncSequences } from "../seed-utils";

/**
 * The LEU and the AAAs with their visual identity, and the positions of their people: the 2026
 * management (current) and earlier periods, so the profiles have a history ("Trajetória").
 * Links and handles are placeholders.
 */

/** Placeholders added to the real identities of the catalog. */
const SAMPLE_TEXTS: Partial<Record<number, Partial<typeof organizations.$inferInsert>>> = {
    [ORG.LEU]: { website: "https://leu.example.com", store_url: "https://loja.leu.example.com" },
    [ORG.KI]: { about: "Atlética das Engenharias de Produção e de Manufatura." },
    [ORG.FEA]: { about: "Atlética da Engenharia de Alimentos. Bicampeã da Copa Bixo.", store_url: "https://loja.aaafea.example.com" },
    [ORG.FEE]: {
        about: "Atlética da Engenharia Elétrica e de Computação. Até 2024 competia como FEEC.",
        website: "https://aaafee.example.com", store_url: "https://loja.aaafee.example.com",
    },
    [ORG.MEC]: { about: "Atlética da Engenharia Mecânica." },
};

const SAMPLE_ORGANIZATIONS = ORGANIZATIONS.map((organization) => {
    const handle = organization.short_name.toLowerCase();
    return { ...organization, instagram: `${handle}.exemplo`, contact_email: `contato@${handle}.example.com`, ...SAMPLE_TEXTS[organization.id] };
});

type Role = "presidente" | "vice" | "diretor" | "membro" | "conselheiro" | "aluno";

const CURRENT = "2026-01-01";

function position(organizationId: number, person: PersonKey, role: Role, area: string | null = null, startedOn = CURRENT, endedOn: string | null = null) {
    return { organization_id: organizationId, user_email: email(person), role, director_area: area, started_on: startedOn, ended_on: endedOn };
}

/** Students of an AAA ("aluno" affiliation), current. */
function students(organizationId: number, people: PersonKey[], startedOn = "2025-03-01") {
    return people.map((person) => position(organizationId, person, "aluno", null, startedOn));
}

/** `president`: e-mail of the LEU president, already registered. */
export async function seedOrganizations(president: string): Promise<void> {
    await db.insert(organizations).values(SAMPLE_ORGANIZATIONS);
    await syncSequences(organizations);

    const positions = [
        // --- LEU, 2026 ---
        position(ORG.LEU, "mariana", "vice"),
        position(ORG.LEU, "rafael", "diretor", "Esportes"),
        position(ORG.LEU, "beatriz", "diretor", "Secretaria"),
        position(ORG.LEU, "lucas", "diretor", "Marketing"),
        position(ORG.LEU, "camila", "diretor", "Financeiro"),
        position(ORG.LEU, "pedro", "membro"),
        position(ORG.LEU, "gabriel", "conselheiro"),
        // --- LEU, earlier ---
        position(ORG.LEU, "mariana", "presidente", null, "2025-01-01", "2025-12-31"),
        position(ORG.LEU, "dev", "diretor", "Esportes", "2025-01-01", "2025-12-31"),
        position(ORG.LEU, "rafael", "membro", null, "2025-03-01", "2025-12-31"),
        position(ORG.LEU, "beatriz", "membro", null, "2024-08-01", "2025-12-31"),
        position(ORG.LEU, "gabriel", "presidente", null, "2024-01-01", "2024-12-31"),
        position(ORG.LEU, "mariana", "diretor", "Eventos", "2024-01-01", "2024-12-31"),

        // --- AAAFEE ---
        position(ORG.FEE, "thiago", "presidente"),
        position(ORG.FEE, "larissa", "vice"),
        position(ORG.FEE, "joao", "diretor", "Esportes"),
        position(ORG.FEE, "fernanda", "diretor", "Marketing"),
        position(ORG.FEE, "bruno", "diretor", "Secretaria"),
        position(ORG.FEE, "juliana", "membro"),
        position(ORG.FEE, "dev", "aluno", null, "2025-01-01"),
        ...students(ORG.FEE, ["arthur", "leonardo", "gabriela", "anaclara", "victor", "marcelo", "paula", "renata"]),
        position(ORG.FEE, "larissa", "presidente", null, "2025-01-01", "2025-12-31"),
        position(ORG.FEE, "thiago", "diretor", "Esportes", "2025-01-01", "2025-12-31"),
        position(ORG.FEE, "joao", "membro", null, "2025-03-01", "2025-12-31"),
        position(ORG.FEE, "dev", "membro", null, "2023-03-01", "2024-12-31"),

        // --- AAAFEA ---
        position(ORG.FEA, "isabela", "presidente"),
        position(ORG.FEA, "gustavo", "diretor", "Esportes"),
        position(ORG.FEA, "carolina", "diretor", "Marketing"),
        ...students(ORG.FEA, ["diego", "bianca", "henrique"]),
        position(ORG.FEA, "isabela", "vice", null, "2025-01-01", "2025-12-31"),

        // --- AAAKI ---
        position(ORG.KI, "matheus", "presidente"),
        position(ORG.KI, "amanda", "diretor", "Esportes"),
        ...students(ORG.KI, ["caio", "yasmin"]),

        // --- AAAMEC ---
        position(ORG.MEC, "felipe", "presidente"),
        position(ORG.MEC, "natalia", "diretor", "Esportes"),
        ...students(ORG.MEC, ["andre", "livia"]),

        // --- AAAXD ---
        position(ORG.XD, "vinicius", "presidente"),
        position(ORG.XD, "leticia", "diretor", "Marketing"),
        ...students(ORG.XD, ["igor"]),

        // --- Other AAAs ---
        position(ORG.ECA, "rodrigo", "presidente"),
        position(ORG.ETA, "daniela", "presidente"),
        position(ORG.FEAGRI, "eduardo", "presidente"),
        position(ORG.FEQ, "sofia", "presidente"),
    ];
    // One current position per person: a sample person who is the president loses their other LEU position.
    await db.insert(organization_positions).values([
        { organization_id: ORG.LEU, user_email: president, role: "presidente", started_on: CURRENT },
        ...positions.filter((row) => !(row.organization_id === ORG.LEU && row.user_email === president && row.ended_on === null)),
    ]);
}
