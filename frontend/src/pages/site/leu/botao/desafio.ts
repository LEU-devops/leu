import { apelidoDe } from '../../../../data/atleticas'
import type { Atletica } from '../../../../types/site'
import type { Nivel } from './regras'

/*
 * "Desafie uma atlética": a link that opens the match with the two atléticas already chosen, the one of who sends it and the one of who opens it.
 * "?desafio=feec-feagri&partida=x1y2z3w4" is a match with who sent it, on the two devices (online.ts); "?desafio=feec-feagri-medio" is one with the
 * computer, for when there are no online matches. The atléticas are only in the address: nothing about anybody is stored.
 */

/** The page of the game (ChampionsLeuguePage.tsx). */
export const enderecoDoJogo = '/champions-leugue'

/** `times`: who opened the link and who challenges, by their places in the list. */
export interface Desafio { times: [number, number]; nivel: Nivel; /** The online match, or null: with the computer. */ partida: string | null }

const niveis: readonly Nivel[] = ['facil', 'medio', 'dificil']
const noLink = (a: Atletica) => apelidoDe(a.siglaCompleta).toLowerCase()

/** The challenge in the address of the page, or null when there is none or it makes no sense: the page opens as always. */
export function lerDesafio(busca: string, atleticas: readonly Atletica[]): Desafio | null {
    const link = new URLSearchParams(busca)
    const [quem, contra, nivel] = (link.get('desafio') ?? '').toLowerCase().split('-')
    const fora = atleticas.findIndex((a) => noLink(a) === quem)
    const casa = atleticas.findIndex((a) => noLink(a) === contra)
    if (casa < 0 || fora < 0 || casa === fora) return null
    const partida = link.get('partida')
    return { times: [casa, fora], nivel: niveis.find((n) => n === nivel) ?? 'medio', partida: partida && /^[\w-]{4,12}$/.test(partida) ? partida : null }
}

/** `nivel` null, a match of two people: who opens the link is alone, and plays with the computer. */
export const linkDoDesafio = (quem: Atletica, contra: Atletica, nivel: Nivel | null) => `${window.location.origin}${enderecoDoJogo}?desafio=${noLink(quem)}-${noLink(contra)}-${nivel ?? 'medio'}`

/** The address of an online match, for the two devices: `quem` made it and `contra` is of who opens the link. */
export const enderecoDaPartida = (quem: Atletica, contra: Atletica, id: string) => `${enderecoDoJogo}?desafio=${noLink(quem)}-${noLink(contra)}&partida=${id}`
