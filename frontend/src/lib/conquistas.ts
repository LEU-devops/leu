/** Champion or 1st place (not "vice"): the placings that get the gold trophy. */
export function ehTitulo(colocacao: string): boolean {
    return /^(campe|1[ºo°]|primeir)/i.test(colocacao.trim())
}

/**
 * What counts as a trophy: the placing of a whole modality, in each naipe, and of each game of the e-sports (FIFA, LoL), which
 * have no overall champion. The result of one event (salto triplo, revezamento), marked with `prova` in the data, is listed but never counted.
 */
export const valeTrofeu = (resultado: { prova?: boolean }): boolean => !resultado.prova

export type Medalha = 'ouro' | 'prata' | 'bronze'

/** Trophy colour of a placing: gold for 1st, silver for 2nd, bronze for 3rd; nothing for the rest. */
export function medalhaDaColocacao(colocacao: string): Medalha | null {
    const texto = colocacao.trim()
    if (ehTitulo(texto)) return 'ouro'
    if (/^(vice|2[ºo°])/i.test(texto)) return 'prata'
    if (/^3[ºo°]/i.test(texto)) return 'bronze'
    return null
}
