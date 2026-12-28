// Regra do site: nunca exibir ou armazenar pontuação de competições. Apenas pódio/colocação.
/**
 * Historical results of the atléticas in the LEU events. Data gathered from the LEU Drive and from the
 * Instagram @leu.unicamp: do not round, complete or guess anything here. Atléticas are written by the code
 * used in the files (AKI, FEE, FEQ, XD, FEA, MEC, FEAGRI, ETA, ECA); the site id of each one (AAAKI, AAAFEE…) is the
 * same used by the route /atleticas/<id>.
 */
export type Evento = 'copa-bixe' | 'copa-eng' | 'copa-e-ng' | 'cyber-cup' | 'jubileu'

/** [1st, 2nd?, 3rd?]; only the champion when the podium is not known. `null` keeps the place of a 2nd that is not known, so that the 3rd stays 3rd. */
type Podio = [campea: string, ...outras: (string | null)[]]

export type Edicao = {
    evento: Evento
    ano: number
    podio: Podio
    fonte: string
}

export type TrofeuTorcida = { evento: 'copa-bixe' | 'copa-eng' | 'copa-e-ng'; ano: number; atletica: string }

export const nomeEvento: Record<Evento, string> = {
    'copa-bixe': 'COPA BIXE',
    'copa-eng': 'COPA ENG',
    'copa-e-ng': 'Copa E-ngenharia',
    'cyber-cup': 'Cyber Cup',
    jubileu: 'JUBILEU',
}

const ed = (evento: Evento, ano: number, podio: Podio, fonte: string): Edicao => ({ evento, ano, podio, fonte })
const HC = 'Histórico de Campeãs (Drive LEU)'
const IG = 'Instagram @leu.unicamp'
/** The champion comes from the HC and the other places, from this survey. */
const HC_LEV = `${HC}; outras posições, Levantamento LEU 2026 (Drive e Instagram)`

export const edicoes: Edicao[] = [
    // Copa Bixe (2020 and 2021: not held)
    ed('copa-bixe', 2007, ['XD'], HC),
    ed('copa-bixe', 2008, ['FEA'], HC),
    ed('copa-bixe', 2009, ['FEQ'], HC),
    ed('copa-bixe', 2010, ['MEC'], HC),
    ed('copa-bixe', 2011, ['MEC', 'FEQ', 'AKI'], 'Relatório Copa Bixo 2011'),
    ed('copa-bixe', 2012, ['AKI'], HC),
    ed('copa-bixe', 2013, ['XD'], HC),
    ed('copa-bixe', 2014, ['AKI'], HC),
    ed('copa-bixe', 2015, ['AKI', 'XD'], HC_LEV),
    ed('copa-bixe', 2016, ['AKI', 'FEAGRI', 'XD'], 'Máximos e Mínimos Copa Bixo 2016'),
    ed('copa-bixe', 2017, ['MEC', 'AKI', 'XD'], 'Classificação Copa Bixo 2017'),
    ed('copa-bixe', 2018, ['FEA', 'AKI', 'ETA'], 'Planilha Resultados 2018'),
    ed('copa-bixe', 2019, ['AKI', null, 'XD'], HC_LEV),
    ed('copa-bixe', 2022, ['AKI', 'FEA', 'FEQ'], 'Planilha Copa Bixe 2022'),
    ed('copa-bixe', 2023, ['AKI', 'FEA', 'XD'], 'Máximos e Mínimos Copa Bixe 2023'),
    ed('copa-bixe', 2024, ['AKI', 'FEE', 'MEC'], HC_LEV),
    ed('copa-bixe', 2025, ['AKI', 'FEE', 'MEC'], IG),
    ed('copa-bixe', 2026, ['FEA', 'AKI', 'XD'], IG),

    // Copa Engenharia (2011: not held; 2020 and 2021: not held in person)
    ed('copa-eng', 2002, ['XD'], HC),
    ed('copa-eng', 2003, ['FEA'], HC),
    ed('copa-eng', 2004, ['FEA'], HC),
    ed('copa-eng', 2005, ['FEA'], HC),
    ed('copa-eng', 2006, ['FEQ'], HC),
    ed('copa-eng', 2007, ['FEA'], HC),
    ed('copa-eng', 2008, ['FEA'], HC),
    ed('copa-eng', 2009, ['FEA'], HC),
    ed('copa-eng', 2010, ['FEA'], HC),
    ed('copa-eng', 2012, ['AKI', 'MEC', 'FEAGRI'], 'Classificação geral Copa Engenharia 2012'),
    ed('copa-eng', 2013, ['AKI', 'FEQ', 'FEA'], 'Planilha Copa Engenharia 2013'),
    ed('copa-eng', 2014, ['AKI'], HC),
    ed('copa-eng', 2015, ['XD', 'AKI', 'FEE'], 'Resultado final Copa Eng 2015'),
    ed('copa-eng', 2016, ['AKI', 'MEC', 'FEQ'], 'Máximos e Mínimos Copa Eng 2016'),
    ed('copa-eng', 2017, ['AKI', 'MEC', 'FEQ'], 'Classificação Copa Eng 2017'),
    ed('copa-eng', 2018, ['AKI', 'FEQ', 'MEC'], IG),
    ed('copa-eng', 2019, ['AKI', 'XD', 'FEQ'], HC_LEV),
    ed('copa-eng', 2022, ['AKI', 'FEA'], HC_LEV),
    ed('copa-eng', 2023, ['MEC', 'FEA'], HC_LEV),
    ed('copa-eng', 2024, ['FEA', null, 'XD'], HC_LEV),
    ed('copa-eng', 2025, ['MEC', 'FEA', 'XD'], 'Máximos e Mínimos Copa Eng 2025'),
    ed('copa-eng', 2026, ['MEC', 'AKI', 'FEA'], 'Planilha oficial Copa Eng 2026'),

    // Copa E-ngenharia (online edition)
    ed('copa-e-ng', 2020, ['FEE', 'MEC', 'AKI'], 'Planilha Copa E-ng 2020'),
    ed('copa-e-ng', 2021, ['FEE', 'AKI', 'FEQ'], 'Planilha Copa E-ng 2021'),

    ed('cyber-cup', 2021, ['FEE'], HC),

    ed('jubileu', 2016, ['FEQ'], 'Confirmado pela AAAFEQ'),
    ed('jubileu', 2017, ['FEQ'], 'Confirmado pela AAAFEQ'),
    ed('jubileu', 2020, ['FEQ', 'FEA', 'FEE'], 'Planilha JubiLEU 2020'),
    ed('jubileu', 2022, ['FEE', 'FEA', 'FEQ'], 'Instagram @aaafea.unicamp'),
    ed('jubileu', 2023, ['FEQ', 'FEA'], 'Instagram @aaafeq'),
    ed('jubileu', 2024, ['FEA'], 'Instagram @aaafea.unicamp'),
    ed('jubileu', 2025, ['FEQ', 'FEE', 'FEA'], 'Planilha JubiLEU 2025'),
    ed('jubileu', 2026, ['FEE', 'FEQ', 'FEA'], 'Informado pela LEU'),
]

/** COPA ENG 2019 and Copa E-ngenharia 2021: Levantamento LEU 2026 (Drive e Instagram). */
export const trofeusTorcida: TrofeuTorcida[] = [
    { evento: 'copa-bixe', ano: 2022, atletica: 'FEA' }, { evento: 'copa-bixe', ano: 2023, atletica: 'FEA' },
    { evento: 'copa-bixe', ano: 2025, atletica: 'ECA' }, { evento: 'copa-bixe', ano: 2026, atletica: 'FEQ' },
    { evento: 'copa-eng', ano: 2019, atletica: 'FEQ' },
    { evento: 'copa-eng', ano: 2022, atletica: 'ECA' }, { evento: 'copa-eng', ano: 2023, atletica: 'FEA' },
    { evento: 'copa-eng', ano: 2025, atletica: 'FEQ' }, { evento: 'copa-eng', ano: 2026, atletica: 'FEQ' },
    { evento: 'copa-e-ng', ano: 2021, atletica: 'FEA' },
]

/* ----------------------------------------------------------------- Calculations */

export type Posicao = 1 | 2 | 3

export interface Resultado {
    evento: Evento
    ano: number
    posicao: Posicao
    fonte: string
}

const ORDEM_EVENTOS: Evento[] = ['copa-bixe', 'copa-eng', 'jubileu', 'copa-e-ng', 'cyber-cup']

/** Code used in the files -> id of the atlética on the site (route /atleticas/<id>). */
const IDS: Record<string, string> = {
    AKI: 'AAAKI',
    FEE: 'AAAFEE',
    FEQ: 'AAAFEQ',
    XD: 'AAAXD',
    FEA: 'AAAFEA',
    MEC: 'AAAMEC',
    FEAGRI: 'AAAFEAGRI',
    ETA: 'AAAETA',
    ECA: 'AAAECA',
}

/** Site id (AAAFEE) or code (FEE) -> code used in the files. */
export function codigoDaAtletica(id: string): string {
    const maiusculo = id.toUpperCase()
    return Object.keys(IDS).find((codigo) => IDS[codigo] === maiusculo || codigo === maiusculo) ?? maiusculo
}

export function idDaAtletica(codigo: string): string {
    return IDS[codigo] ?? codigo
}

function todosResultados(): (Resultado & { codigo: string })[] {
    // Cyber Cup is not shown among the trophies of the atléticas (it stays on the Copa Eng page).
    return edicoes.filter((e) => e.evento !== 'cyber-cup').flatMap((e) =>
        e.podio.flatMap((codigo, i) => codigo ? [{ codigo, evento: e.evento, ano: e.ano, posicao: (i + 1) as Posicao, fonte: e.fonte }] : []),
    )
}

export interface ConquistasDaAtletica {
    /** Newest first (same year: by event order). */
    resultados: Resultado[]
    /** Troféu Torcida, newest first; counted apart from the titles. */
    torcida: TrofeuTorcida[]
}

/** Titles, 2nd and 3rd places and Troféu Torcida of one atlética, by site id (AAAFEE) or code (FEE). */
export function conquistasDaAtletica(id: string): ConquistasDaAtletica {
    const codigo = codigoDaAtletica(id)
    const resultados = todosResultados()
        .filter((r) => r.codigo === codigo)
        .map((r) => ({ evento: r.evento, ano: r.ano, posicao: r.posicao, fonte: r.fonte }))
        .sort((a, b) => b.ano - a.ano || ORDEM_EVENTOS.indexOf(a.evento) - ORDEM_EVENTOS.indexOf(b.evento))
    return {
        resultados,
        torcida: trofeusTorcida.filter((t) => t.atletica === codigo).sort((a, b) => b.ano - a.ano),
    }
}

export interface LinhaQuadro {
    codigo: string
    id: string
    copaBixe: number
    copaEng: number
    jubileu: number
    /** Copa Bixe + Copa Eng + JubiLEU (the online Copa E-ngenharia, Cyber Cup and Troféu Torcida do not count). */
    total: number
}

/** Titles of every atlética in the history, by event; sorted by total, ties by Copa Eng titles. */
export function quadroDeTitulos(): LinhaQuadro[] {
    const resultados = todosResultados()
    const codigos = new Set<string>([...resultados.map((r) => r.codigo), ...trofeusTorcida.map((t) => t.atletica)])
    const titulos = (codigo: string, evento: Evento) => resultados.filter((r) => r.codigo === codigo && r.evento === evento && r.posicao === 1).length
    return [...codigos]
        .map((codigo) => {
            const copaBixe = titulos(codigo, 'copa-bixe')
            const copaEng = titulos(codigo, 'copa-eng')
            const jubileu = titulos(codigo, 'jubileu')
            return { codigo, id: idDaAtletica(codigo), copaBixe, copaEng, jubileu, total: copaBixe + copaEng + jubileu }
        })
        .sort((a, b) => b.total - a.total || b.copaEng - a.copaEng || a.codigo.localeCompare(b.codigo))
}

/* ----------------------------------------------------------------- Per event (Eventos pages) */

/** Years without a champion, by event, and why. */
export const anosSemCampea: Record<'copa-bixe' | 'copa-eng' | 'jubileu', { ano: number; motivo: string }[]> = {
    'copa-bixe': [{ ano: 2020, motivo: 'Não houve edição' }, { ano: 2021, motivo: 'Não houve edição' }],
    'copa-eng': [{ ano: 2011, motivo: 'Não houve edição' }, { ano: 2020, motivo: 'Não houve edição presencial' }, { ano: 2021, motivo: 'Não houve edição presencial' }],
    jubileu: [{ ano: 2018, motivo: 'Terminou sem campeã' }, { ano: 2019, motivo: 'Não houve edição' }, { ano: 2021, motivo: 'Não houve edição' }],
}

/** Editions of one event, newest first. */
export function edicoesDoEvento(evento: Evento): Edicao[] {
    return edicoes.filter((e) => e.evento === evento).sort((a, b) => b.ano - a.ano)
}

export interface LinhaRanking {
    codigo: string
    id: string
    titulos: number
}

/** Atléticas by number of titles in one event, most titles first (ties by code). */
export function rankingDeTitulos(evento: Evento): LinhaRanking[] {
    const contagem = new Map<string, number>()
    for (const e of edicoes) if (e.evento === evento) contagem.set(e.podio[0], (contagem.get(e.podio[0]) ?? 0) + 1)
    return [...contagem.entries()].map(([codigo, titulos]) => ({ codigo, id: idDaAtletica(codigo), titulos })).sort((a, b) => b.titulos - a.titulos || a.codigo.localeCompare(b.codigo))
}

/** Troféu Torcida of one event, newest first. */
export function torcidaDoEvento(evento: 'copa-bixe' | 'copa-eng'): TrofeuTorcida[] {
    return trofeusTorcida.filter((t) => t.evento === evento).sort((a, b) => b.ano - a.ano)
}
