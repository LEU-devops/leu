import type { cups, organizations, venues } from "../src/db/schema";
import type { Modality } from "../src/types/competition";

/**
 * The real data every database starts with, used by the production seed and by the sample one.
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
        gradient: "linear-gradient(135deg, #14532d 0%, #052e16 100%)", accent_color: "#22c55e",
        site_code: "AKI", courses: ["Produção", "Manufatura"],
    },
    {
        id: ORG.ECA, kind: "atletica", short_name: "AAAECA", name: "Associação Atlética Acadêmica da Engenharia de Controle e Automação",
        gradient: "linear-gradient(135deg, #1e3a8a 0%, #172554 100%)", accent_color: "#3b82f6",
        courses: ["Controle e Automação"],
    },
    {
        id: ORG.ETA, kind: "atletica", short_name: "AAAETA", name: "Associação Atlética Acadêmica das Engenharias de Telecomunicações, Transportes e Ambiental",
        gradient: "linear-gradient(135deg, #0f766e 0%, #134e4a 100%)", accent_color: "#14b8a6",
        courses: ["Transportes", "Telecomunicações", "Ambiental"],
    },
    {
        id: ORG.FEA, kind: "atletica", short_name: "AAAFEA", name: "Associação Atlética Acadêmica da Faculdade de Engenharia de Alimentos",
        gradient: "linear-gradient(135deg, #854d0e 0%, #422006 100%)", accent_color: "#eab308",
        courses: ["Alimentos"],
    },
    {
        id: ORG.FEAGRI, kind: "atletica", short_name: "AAAFEAGRI", name: "Associação Atlética Acadêmica da Faculdade de Engenharia Agrícola",
        gradient: "linear-gradient(135deg, #4d7c0f 0%, #1a2e05 100%)", accent_color: "#84cc16",
        courses: ["Agrícola"],
    },
    {
        id: ORG.FEE, kind: "atletica", short_name: "AAAFEE", name: "Associação Atlética Acadêmica da Faculdade de Engenharia Elétrica",
        gradient: "linear-gradient(135deg, #9f1239 0%, #4c0519 100%)", accent_color: "#f43f5e",
        site_code: "FEEC", courses: ["Elétrica", "Computação"],
    },
    {
        id: ORG.FEQ, kind: "atletica", short_name: "AAAFEQ", name: "Associação Atlética Acadêmica da Faculdade de Engenharia Química",
        gradient: "linear-gradient(135deg, #9a3412 0%, #431407 100%)", accent_color: "#f97316",
        courses: ["Química"],
    },
    {
        id: ORG.MEC, kind: "atletica", short_name: "AAAMEC", name: "Associação Atlética Acadêmica da Engenharia Mecânica",
        gradient: "linear-gradient(135deg, #334155 0%, #0f172a 100%)", accent_color: null,
        courses: ["Mecânica"],
    },
    {
        id: ORG.XD, kind: "atletica", short_name: "AAAXD", name: "Associação Atlética Acadêmica X de Dezembro",
        gradient: "linear-gradient(135deg, #0f172a 0%, #1e293b 100%)", accent_color: "#a855f7",
        courses: ["Civil"],
    },
] satisfies (typeof organizations.$inferInsert)[];

export const CUP = { ENG: 1, BIXO: 2, INTER: 3 } as const;

export const CUPS = [
    { id: CUP.ENG, name: "Copa Eng" },
    { id: CUP.BIXO, name: "Copa Bixo" },
    { id: CUP.INTER, name: "InterGestões" },
] satisfies (typeof cups.$inferInsert)[];

export const MODALITIES = [
    { code: "BM", name: "Basquete Masculino", type: "chaveamento" },
    { code: "BF", name: "Basquete Feminino", type: "chaveamento" },
    { code: "FM", name: "Futsal Masculino", type: "chaveamento" },
    { code: "FF", name: "Futsal Feminino", type: "chaveamento" },
    { code: "VM", name: "Vôlei Masculino", type: "chaveamento" },
    { code: "VF", name: "Vôlei Feminino", type: "chaveamento" },
    { code: "HM", name: "Handebol Masculino", type: "chaveamento" },
    { code: "HF", name: "Handebol Feminino", type: "chaveamento" },
    { code: "TMM", name: "Tênis de Mesa Masculino", type: "chaveamento" },
    { code: "TMF", name: "Tênis de Mesa Feminino", type: "chaveamento" },
    { code: "TM", name: "Tênis Campo Masculino", type: "chaveamento" },
    { code: "TF", name: "Tênis Campo Feminino", type: "chaveamento" },
    { code: "XA", name: "Xadrez Absoluto", type: "chaveamento" },
    { code: "ATM", name: "Atletismo Masculino", type: "atletismo" },
    { code: "ATF", name: "Atletismo Feminino", type: "atletismo" },
    { code: "NTA", name: "Natação Absoluto", type: "natacao" },
    { code: "NTF", name: "Natação Feminino", type: "natacao" },
    { code: "NTM", name: "Natação Masculino", type: "natacao" },
] satisfies Modality[];

export const VENUES = [
    { id: 1, name: "FEF", parent_id: null },
    { id: 2, name: "Ginásio Multidisciplinar", parent_id: null },
    { id: 3, name: "Vôlei", parent_id: 1 },
    { id: 4, name: "Basquete", parent_id: 1 },
    { id: 5, name: "Fut/Hand", parent_id: 1 },
    { id: 6, name: "Q1", parent_id: 3 },
    { id: 7, name: "Q2", parent_id: 3 },
    { id: 8, name: "Q3", parent_id: 3 },
    { id: 9, name: "Q1", parent_id: 4 },
    { id: 10, name: "Q2", parent_id: 4 },
    { id: 11, name: "Q3", parent_id: 4 },
    { id: 12, name: "Q1", parent_id: 5 },
    { id: 13, name: "Q2", parent_id: 5 },
    { id: 14, name: "Q3", parent_id: 5 },
    { id: 17, name: "Aquário", parent_id: 1 },
    { id: 18, name: "Pista", parent_id: 1 },
    { id: 19, name: "Tênis", parent_id: 1 },
    { id: 20, name: "Piscina", parent_id: 1 },
    { id: 21, name: "Q1", parent_id: 19 },
    { id: 22, name: "Q2", parent_id: 19 },
] satisfies (typeof venues.$inferInsert)[];
