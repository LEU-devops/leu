/** Instagram of each atlética (without the @), by sigla. The pages build the profile link from it. */
export const instagramAtleticas: Record<string, string> = {
    FEEC: 'aaafee.unicamp',
    FEA: 'aaafea.unicamp',
    FEAGRI: 'aaafeagri',
    FEQ: 'aaafeq',
    MEC: 'aaamecunicamp',
    ECA: 'aaaeca.unicamp',
    ETA: 'aaaeta_',
    AKI: 'atleticakamal',
    XD: 'civilunicamp',
}

/**
 * How each atlética is called, by full name. The first nickname is the main one: it takes the place of the full name in the
 * championships (`apelidoDe`). All of them show on the page of the atlética.
 */
export const apelidosAtleticas: Record<string, [string, ...string[]]> = {
    AAAFEE: ['FEEC', 'Elétrica'],
    AAAFEA: ['FEA'],
    AAAMEC: ['MEC'],
    AAAFEQ: ['EQ'],
    AAAFEAGRI: ['FEAGRI'],
    AAAKI: ['AKI'],
    AAAETA: ['ETA'],
    AAAXD: ['Civil', 'XD'],
    AAAECA: ['ECA'],
}

/** Main nickname of an atlética as written in the championships ("CIVIL"), by full name. */
export function apelidoDe(id: string): string {
    return (apelidosAtleticas[id]?.[0] ?? id).toUpperCase()
}

/** Cheers page (store and events) of each atlética, by sigla. Optional: an atlética without an entry shows no link. */
export const cheersAtleticas: Record<string, string> = {
    FEEC: 'https://cheers.com.br/pagina/atletica-da-faculdade-de-engenharia-eletrica-da-unicamp-aaafee',
    FEA: 'https://cheers.com.br/pagina/aaafea-unicamp',
    FEAGRI: 'https://cheers.com.br/pagina/aaafeagri~267',
    FEQ: 'https://cheers.com.br/pagina/aaafeq-unicamp~15037',
    MEC: 'https://cheers.com.br/pagina/aaamec-engenharia-mecanica-unicamp~115',
    ECA: 'https://cheers.com.br/pagina/aaaeca-unicamp~231',
    ETA: 'https://cheers.com.br/pagina/aaaeta',
    AKI: 'https://cheers.com.br/pagina/aaaki',
    XD: 'https://cheers.com.br/pagina/aaaxd~381',
}

/** LinkedIn page of each atlética, by sigla. Optional: an atlética without an entry shows no link. */
export const linkedinAtleticas: Record<string, string> = {
    FEEC: 'https://www.linkedin.com/company/aaafee/',
    FEA: 'https://www.linkedin.com/company/associa%C3%A7%C3%A3o-acad%C3%AAmica-atl%C3%A9tica-da-faculdade-de-engenharia-de-alimentos/',
    FEAGRI: 'https://www.linkedin.com/company/aaafeagri-unicamp/',
    FEQ: 'https://www.linkedin.com/company/aaafeq/',
    MEC: 'https://www.linkedin.com/company/associa%C3%A7%C3%A3o-atl%C3%A9tica-acad%C3%AAmica-da-engenharia-mec%C3%A2nica-unicamp/',
    ECA: 'https://www.linkedin.com/company/aaaeca-associa%C3%A7%C3%A3o-atl%C3%A9tica-e-acad%C3%AAmica-da-engenharia-de-controle-e-automa-ao/',
    ETA: 'https://www.linkedin.com/company/aaaeta-unicamp/',
    AKI: 'https://www.linkedin.com/company/aaaki/',
    XD: 'https://www.linkedin.com/company/aaaxd/',
}

/** Course text written by hand, when the automatic one (from the course list) does not say it right. By sigla. */
export const cursosEscritos: Record<string, string> = {
    FEEC: 'Engenharia Elétrica',
}

/**
 * Atléticas whose shield is drawn in one colour only, the same as their primary colour (the details are
 * transparent). On a block of that colour the shield vanishes, so it is shown as a one-colour version in
 * the text colour. By sigla and by full name.
 */
export const escudosMonocromaticos = new Set(['FEA', 'FEQ', 'MEC', 'AAAFEA', 'AAAFEQ', 'AAAMEC'])

/**
 * Where the main drawing of each shield of public/logos is in its image, measured from the file: its centre and its diameter, from 0 to 1.
 * The image has the shield in the middle, but not the drawing: a line of text under it, or a banner, takes it up or to a side. What grows, grows from here.
 */
export const desenhoDoEscudo: Record<string, { x: number; y: number; diametro: number }> = {
    AAAFEAGRI: { x: 0.5, y: 0.45, diametro: 0.92 },
    AAAFEE: { x: 0.49, y: 0.52, diametro: 1 },
    AAAFEQ: { x: 0.497, y: 0.387, diametro: 0.95 },
    AAAKI: { x: 0.49, y: 0.48, diametro: 0.95 },
    AAAMEC: { x: 0.51, y: 0.485, diametro: 1 },
    AAAXD: { x: 0.5, y: 0.5, diametro: 0.92 },
}

/**
 * On a phone, the shield that opens beside the text is cut by a low row, and the face of the mascot always has to show. This is the
 * point of each image, from 0 to 1, that stays in the middle of what shows: near the face, not always on it. `tamanho`: how big the
 * shield opens, 1 being the usual size; less when the mascot is too wide to fit.
 */
export const mascoteDoEscudo: Record<string, { x: number; y: number; tamanho?: number }> = {
    AAAECA: { x: 0.38, y: 0.45 },
    AAAETA: { x: 0.46, y: 0.3 },
    AAAFEA: { x: 0.42, y: 0.5, tamanho: 0.9 },
    AAAFEAGRI: { x: 0.47, y: 0.32 },
    AAAFEE: { x: 0.25, y: 0.41, tamanho: 0.9 },
    AAAFEQ: { x: 0.6, y: 0.39, tamanho: 0.82 },
    AAAKI: { x: 0.46, y: 0.42 },
    AAAMEC: { x: 0.6, y: 0.52, tamanho: 0.84 },
    AAAXD: { x: 0.47, y: 0.3 },
}
