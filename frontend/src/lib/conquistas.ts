/** Champion or 1st place (not "vice"): the placings that get the gold trophy. */
export function ehTitulo(colocacao: string): boolean {
    return /^(campe|1[ºo°]|primeir)/i.test(colocacao.trim())
}

export type Medalha = 'ouro' | 'prata' | 'bronze'

/** Trophy colour of a placing: gold for 1st, silver for 2nd, bronze for 3rd; nothing for the rest. */
export function medalhaDaColocacao(colocacao: string): Medalha | null {
    const texto = colocacao.trim()
    if (ehTitulo(texto)) return 'ouro'
    if (/^(vice|2[ºo°])/i.test(texto)) return 'prata'
    if (/^3[ºo°]/i.test(texto)) return 'bronze'
    return null
}

/** Tailwind text colour of each trophy. */
export const corMedalha: Record<Medalha, string> = {
    ouro: 'text-[#C9971C]',
    prata: 'text-[#9AA0A6]',
    bronze: 'text-[#A8672D]',
}
