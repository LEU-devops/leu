import type { Organization, OrganizationRole } from "../../types/organizations";

/**
 * Pure rules that turn organizations and positions into what the institutional site shows.
 * The answers are in Portuguese because they follow frontend/src/types/site.ts.
 */

export interface Imagem {
    url: string;
    alt: string;
    proporcao?: number;
}

/** Code of an organization in the site and its URLs: "FEEC" if set, otherwise "AAAFEA" → "FEA". */
export function siteCode(organization: Pick<Organization, "short_name" | "site_code">): string {
    return organization.site_code ?? (organization.short_name.replace(/^AAA/, "") || organization.short_name);
}

/** "Vôlei Masculino" → "volei-masculino", the id of that team in the site. */
export function slug(text: string): string {
    return text.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

// --- COLORS ---

const DARK = "#0e0e0e";
const LIGHT = "#ffffff";

function luminance(hex: string): number {
    const [r, g, b] = [1, 3, 5].map((start) => {
        const channel = parseInt(hex.slice(start, start + 2), 16) / 255;
        return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(a: string, b: string): number {
    const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x);
    return (light + 0.05) / (dark + 0.05);
}

/** White or near-black, whichever reads better on the worst of the `backgrounds`. */
export function readableTextColor(backgrounds: string[]): string {
    const worst = (text: string) => Math.min(...backgrounds.map((background) => contrast(text, background)));
    return worst(LIGHT) >= worst(DARK) ? LIGHT : DARK;
}

export interface Paleta {
    primaria: string;
    secundaria: string;
    textoSobrePrimaria: string;
    gradiente: string;
}

/** Site palette from the gradient (its two colors) and the accent color. */
export function palette({ gradient, accent_color }: Pick<Organization, "gradient" | "accent_color">): Paleta {
    const colors = gradient.match(/#[0-9a-f]{6}/gi) ?? [];
    const from = colors[0] ?? "#1f2937";
    const to = colors[1] ?? from;
    return {
        primaria: from,
        secundaria: accent_color ?? to,
        textoSobrePrimaria: readableTextColor([from, to]),
        gradiente: gradient,
    };
}

// --- BOARDS ---

export interface BoardPosition {
    id: number;
    role: OrganizationRole;
    director_area: string | null;
    started_on: string;
    nickname: string;
    course: string | null;
    profile_photo_url: string | null;
}

export interface Membro {
    id: string;
    apelido: string;
    curso: string | null;
    foto: Imagem | null;
}

export interface Diretoria {
    id: string;
    nome: string;
    entidade: string;
    grupo: "diretoria" | "diretoria_interna" | "conselho";
    /** Year the most recent member took office. */
    ano: number;
    ordem: number;
    membros: Membro[];
}

/** Display order of the known areas; the others come after, alphabetically. */
const AREA_ORDER = ["esportes", "patrimonios", "patrimonio", "marketing", "parcerias", "produtos", "eventos", "administrativo-financeiro", "financeiro", "secretaria", "social"];

function areaRank(area: string): number {
    const index = AREA_ORDER.indexOf(slug(area));
    return index === -1 ? AREA_ORDER.length : index;
}

const ROLE_ORDER: OrganizationRole[] = ["presidente", "vice", "diretor", "conselheiro"];

function board(entidade: string, grupo: Diretoria["grupo"], nome: string, positions: BoardPosition[]): Omit<Diretoria, "ordem"> {
    const sorted = [...positions].sort((a, b) =>
        ROLE_ORDER.indexOf(a.role) - ROLE_ORDER.indexOf(b.role) || a.nickname.localeCompare(b.nickname, "pt-BR"));
    return {
        id: `${slug(entidade)}-${grupo}-${slug(nome)}`,
        nome,
        entidade,
        grupo,
        ano: Math.max(...positions.map((position) => Number(position.started_on.slice(0, 4)))),
        // Only nickname, course and photo: the real name and the e-mail never reach the site.
        membros: sorted.map((position) => ({
            id: String(position.id),
            apelido: position.nickname,
            curso: position.course,
            foto: position.profile_photo_url ? { url: position.profile_photo_url, alt: `Foto de ${position.nickname}`, proporcao: 1 } : null,
        })),
    };
}

const isPresidency = (position: BoardPosition) => position.role === "presidente" || position.role === "vice";

function ordered(boards: Omit<Diretoria, "ordem">[]): Diretoria[] {
    return boards.map((item, ordem) => ({ ...item, ordem }));
}

/**
 * Boards of one organization from its current positions: Presidência, one per director area, and
 * Conselho (a group of its own only in the LEU). "membro" and "aluno" are not shown.
 */
export function organizationBoards(entidade: string, positions: BoardPosition[]): Diretoria[] {
    const boards: Omit<Diretoria, "ordem">[] = [];

    const presidency = positions.filter(isPresidency);
    if (presidency.length > 0) boards.push(board(entidade, "diretoria", "Presidência", presidency));

    // Areas are typed by hand: "Esportes" and "esportes" are the same board.
    const areas = new Map<string, { name: string; positions: BoardPosition[] }>();
    for (const position of positions) {
        if (position.role !== "diretor") continue;
        const name = position.director_area?.trim() || "Diretoria";
        const area = areas.get(slug(name)) ?? { name, positions: [] };
        area.positions.push(position);
        areas.set(slug(name), area);
    }
    for (const area of [...areas.values()].sort((a, b) => areaRank(a.name) - areaRank(b.name) || a.name.localeCompare(b.name, "pt-BR")))
        boards.push(board(entidade, "diretoria", area.name, area.positions));

    const council = positions.filter((position) => position.role === "conselheiro");
    if (council.length > 0) boards.push(board(entidade, entidade === "LEU" ? "conselho" : "diretoria", "Conselho", council));

    return ordered(boards);
}

/** Diretoria Interna da LEU: one board per AAA, with its president and vice. */
export function internalBoards(associations: { short_name: string; positions: BoardPosition[] }[]): Diretoria[] {
    return ordered(associations
        .map(({ short_name, positions }) => ({ short_name, positions: positions.filter(isPresidency) }))
        .filter(({ positions }) => positions.length > 0)
        .map(({ short_name, positions }) => board("LEU", "diretoria_interna", short_name, positions)));
}
