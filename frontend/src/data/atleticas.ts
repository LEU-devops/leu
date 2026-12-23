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

/** Course text written by hand, when the automatic one (from the course list) does not say it right. By sigla. */
export const cursosEscritos: Record<string, string> = {
    FEEC: 'Engenharia Elétrica (e Engenharia de Computação nas Copas)',
}

/**
 * Atléticas whose shield is drawn in one colour only, the same as their primary colour (the details are
 * transparent). On a block of that colour the shield vanishes, so it is shown as a one-colour version in
 * the text colour. By sigla and by full name.
 */
export const escudosMonocromaticos = new Set(['FEA', 'FEQ', 'MEC', 'AAAFEA', 'AAAFEQ', 'AAAMEC'])
