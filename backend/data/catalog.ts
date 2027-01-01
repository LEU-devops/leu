import type { cups, organizations, sports, venues } from "../src/db/schema";
import { GENDER_NAMES, type CatalogRow, type Gender } from "../src/types/competition";

/**
 * The real data every database starts with, used by both options of the seed (necessary data and full example).
 * Nothing made up goes here: placeholders belong to data/seeds.
 */

/** Organization ids used across the seeds. */
export const ORG = { LEU: 1, KI: 2, ECA: 3, ETA: 4, FEA: 5, FEAGRI: 6, FEE: 7, FEQ: 8, MEC: 9, XD: 10 } as const;

/**
 * The LEU and its AAAs. The app cannot create them, only edit them. The logos are the bundled
 * frontend/public/logos/{short_name}.webp until one is uploaded.
 */
export const ORGANIZATIONS = [
    {
        id: ORG.LEU, kind: "leu", short_name: "LEU", name: "Liga das Engenharias da UNICAMP",
        gradient: "linear-gradient(135deg, #7f1d1d 0%, #111827 100%)", accent_color: "#ef4444",
        about: "A LEU reúne as atléticas das engenharias da UNICAMP e organiza a Copa Eng, a Copa Bixo e o InterGestões.\n\nTambém representa as engenharias nos campeonatos universitários.",
    },
    {
        id: ORG.KI, kind: "atletica", short_name: "AAAKI", name: "Associação Atlética Acadêmica Kamal Ismail",
        gradient: "linear-gradient(135deg, #9e1b14 0%, #4a0a06 100%)", accent_color: "#f2c200",
        site_code: "AKI", courses: ["Produção", "Manufatura"],
    },
    {
        id: ORG.ECA, kind: "atletica", short_name: "AAAECA", name: "Associação Atlética Acadêmica da Engenharia de Controle e Automação",
        gradient: "linear-gradient(135deg, #fdcc02 0%, #8f7300 100%)", accent_color: "#1b1b1b",
        courses: ["Controle e Automação"],
    },
    {
        id: ORG.ETA, kind: "atletica", short_name: "AAAETA", name: "Associação Atlética Acadêmica das Engenharias de Telecomunicações, Transportes e Ambiental",
        gradient: "linear-gradient(135deg, #470767 0%, #24033a 100%)", accent_color: "#fdcc02",
        courses: ["Transportes", "Telecomunicações", "Ambiental"],
    },
    {
        id: ORG.FEA, kind: "atletica", short_name: "AAAFEA", name: "Associação Atlética Acadêmica da Faculdade de Engenharia de Alimentos",
        gradient: "linear-gradient(135deg, #c62828 0%, #7a1010 100%)", accent_color: "#f2c200",
        courses: ["Alimentos"],
    },
    {
        id: ORG.FEAGRI, kind: "atletica", short_name: "AAAFEAGRI", name: "Associação Atlética Acadêmica da Faculdade de Engenharia Agrícola",
        gradient: "linear-gradient(135deg, #2e7d32 0%, #154a18 100%)", accent_color: "#f4e04d",
        courses: ["Agrícola"],
    },
    {
        id: ORG.FEE, kind: "atletica", short_name: "AAAFEE", name: "Associação Atlética Acadêmica da Faculdade de Engenharia Elétrica",
        gradient: "linear-gradient(135deg, #0a2fc0 0%, #061a6b 100%)", accent_color: "#f2c200",
        site_code: "FEEC", courses: ["Elétrica", "Computação"],
    },
    {
        id: ORG.FEQ, kind: "atletica", short_name: "AAAFEQ", name: "Associação Atlética Acadêmica da Faculdade de Engenharia Química",
        gradient: "linear-gradient(135deg, #e8710a 0%, #9a4a00 100%)", accent_color: "#1a1a1a",
        courses: ["Química"],
    },
    {
        id: ORG.MEC, kind: "atletica", short_name: "AAAMEC", name: "Associação Atlética Acadêmica da Engenharia Mecânica",
        gradient: "linear-gradient(135deg, #000050 0%, #000028 100%)", accent_color: "#ffffff",
        courses: ["Mecânica"],
    },
    {
        id: ORG.XD, kind: "atletica", short_name: "AAAXD", name: "Associação Atlética Acadêmica X de Dezembro",
        gradient: "linear-gradient(135deg, #6b7280 0%, #2f343b 100%)", accent_color: "#e63946",
        courses: ["Civil"],
    },
] satisfies (typeof organizations.$inferInsert)[];

export const CUP = { ENG: 1, BIXO: 2, INTER: 3 } as const;

export const CUPS = [
    { id: CUP.ENG, name: "Copa Eng" },
    { id: CUP.BIXO, name: "Copa Bixo" },
    { id: CUP.INTER, name: "InterGestões" },
] satisfies (typeof cups.$inferInsert)[];

/** Sport ids used by the modalities and the venues. */
export const SPORT = { BASQUETE: 1, FUTSAL: 2, VOLEI: 3, HANDEBOL: 4, TENIS_MESA: 5, TENIS_CAMPO: 6, XADREZ: 7, ATLETISMO: 8, NATACAO: 9 } as const;

export const SPORTS = [
    { id: SPORT.BASQUETE, name: "Basquete", type: "chaveamento", default_minutes: 90 },
    { id: SPORT.FUTSAL, name: "Futsal", type: "chaveamento", default_minutes: 90 },
    { id: SPORT.VOLEI, name: "Vôlei", type: "chaveamento", default_minutes: 90 },
    { id: SPORT.HANDEBOL, name: "Handebol", type: "chaveamento", default_minutes: 90 },
    { id: SPORT.TENIS_MESA, name: "Tênis de Mesa", type: "chaveamento", default_minutes: 45 },
    { id: SPORT.TENIS_CAMPO, name: "Tênis Campo", type: "chaveamento", default_minutes: 60 },
    { id: SPORT.XADREZ, name: "Xadrez", type: "chaveamento", default_minutes: 60 },
    { id: SPORT.ATLETISMO, name: "Atletismo", type: "provas", default_minutes: 30 },
    { id: SPORT.NATACAO, name: "Natação", type: "provas", default_minutes: 30 },
] satisfies (typeof sports.$inferInsert)[];

const sportName = new Map<number, string>(SPORTS.map((sport) => [sport.id, sport.name]));

/** A catalog modality: a sport in one gender, named after both. */
function modality(code: string, sport_id: number, gender: Gender): CatalogRow {
    return { code, name: `${sportName.get(sport_id)} ${GENDER_NAMES[gender]}`, sport_id, gender };
}

export const MODALITIES: CatalogRow[] = [
    modality("BM", SPORT.BASQUETE, "masculino"),
    modality("BF", SPORT.BASQUETE, "feminino"),
    modality("FM", SPORT.FUTSAL, "masculino"),
    modality("FF", SPORT.FUTSAL, "feminino"),
    modality("VM", SPORT.VOLEI, "masculino"),
    modality("VF", SPORT.VOLEI, "feminino"),
    modality("HM", SPORT.HANDEBOL, "masculino"),
    modality("HF", SPORT.HANDEBOL, "feminino"),
    modality("TMM", SPORT.TENIS_MESA, "masculino"),
    modality("TMF", SPORT.TENIS_MESA, "feminino"),
    modality("TM", SPORT.TENIS_CAMPO, "masculino"),
    modality("TF", SPORT.TENIS_CAMPO, "feminino"),
    modality("XA", SPORT.XADREZ, "absoluto"),
    modality("ATM", SPORT.ATLETISMO, "masculino"),
    modality("ATF", SPORT.ATLETISMO, "feminino"),
    modality("NTA", SPORT.NATACAO, "absoluto"),
    modality("NTF", SPORT.NATACAO, "feminino"),
    modality("NTM", SPORT.NATACAO, "masculino"),
];

export const VENUES = [
    { id: 1, name: "FEF", display_name: "FEF", parent_id: null },
    { id: 2, name: "Ginásio Multidisciplinar", display_name: "GMU", parent_id: null },
    { id: 3, name: "Vôlei", display_name: "Vôlei", parent_id: 1 },
    { id: 4, name: "Basquete", display_name: "Basquete", parent_id: 1 },
    { id: 5, name: "Fut/Hand", display_name: "Fut/Hand", parent_id: 1 },
    { id: 6, name: "Q1", display_name: "Vôlei Q1", parent_id: 3 },
    { id: 7, name: "Q2", display_name: "Vôlei Q2", parent_id: 3 },
    { id: 8, name: "Q3", display_name: "Vôlei Q3", parent_id: 3 },
    { id: 9, name: "Q1", display_name: "Basquete Q1", parent_id: 4 },
    { id: 10, name: "Q2", display_name: "Basquete Q2", parent_id: 4 },
    { id: 11, name: "Q3", display_name: "Basquete Q3", parent_id: 4 },
    { id: 12, name: "Q1", display_name: "Fut/Hand Q1", parent_id: 5 },
    { id: 13, name: "Q2", display_name: "Fut/Hand Q2", parent_id: 5 },
    { id: 14, name: "Q3", display_name: "Fut/Hand Q3", parent_id: 5 },
    { id: 17, name: "Aquário", display_name: "Aquário", parent_id: 1 },
    { id: 18, name: "Pista", display_name: "Pista", parent_id: 1 },
    { id: 19, name: "Tênis", display_name: "Tênis", parent_id: 1 },
    { id: 20, name: "Piscina", display_name: "Piscina", parent_id: 1 },
    { id: 21, name: "Q1", display_name: "Tênis Q1", parent_id: 19 },
    { id: 22, name: "Q2", display_name: "Tênis Q2", parent_id: 19 },
] satisfies (typeof venues.$inferInsert)[];

/** Which sports each venue is offered for: a parent and the venues inside it list the same ones. */
const VENUE_SPORT_TREES: [number[], number[]][] = [
    [[3, 6, 7, 8], [SPORT.VOLEI]],
    [[4, 9, 10, 11], [SPORT.BASQUETE]],
    [[5, 12, 13, 14], [SPORT.FUTSAL, SPORT.HANDEBOL]],
    [[2], [SPORT.VOLEI, SPORT.BASQUETE, SPORT.FUTSAL, SPORT.HANDEBOL, SPORT.TENIS_MESA, SPORT.XADREZ]],
    [[17], [SPORT.TENIS_MESA, SPORT.XADREZ]],
    [[18], [SPORT.ATLETISMO]],
    [[19, 21, 22], [SPORT.TENIS_CAMPO]],
    [[20], [SPORT.NATACAO]],
];
export const VENUE_SPORTS = VENUE_SPORT_TREES.flatMap(([venueIds, sportIds]) => venueIds.flatMap((venue_id) => sportIds.map((sport_id) => ({ venue_id, sport_id }))));
