import { apelidoDe } from '../../../../data/atleticas'
import type { Atletica } from '../../../../types/site'
import type { Nivel } from './regras'

/*
 * "Desafie uma atlética": who wins gets a link that opens the match with the two atléticas already chosen, and whoever opens it plays
 * with the one that lost. Everything is in the address ("/futebol-de-botoes?desafio=feec-feagri-medio"), so nothing about anybody is sent or stored.
 */

/** The page of the game (FutebolDeBotoesPage.tsx). */
export const enderecoDoJogo = '/futebol-de-botoes'

/** `times`: who opened the link and who challenges, by their places in the list. */
export interface Desafio { times: [number, number]; nivel: Nivel }

const niveis: readonly Nivel[] = ['facil', 'medio', 'dificil']
const noLink = (a: Atletica) => apelidoDe(a.siglaCompleta).toLowerCase()

/** The challenge in the address of the page, or null when there is none or it makes no sense: the page opens as always. */
export function lerDesafio(busca: string, atleticas: readonly Atletica[]): Desafio | null {
    const [quem, contra, nivel] = (new URLSearchParams(busca).get('desafio') ?? '').toLowerCase().split('-')
    const fora = atleticas.findIndex((a) => noLink(a) === quem)
    const casa = atleticas.findIndex((a) => noLink(a) === contra)
    if (casa < 0 || fora < 0 || casa === fora) return null
    return { times: [casa, fora], nivel: niveis.find((n) => n === nivel) ?? 'medio' }
}

/** `nivel` null, a match of two people: who opens the link is alone, and plays with the computer. */
export const linkDoDesafio = (quem: Atletica, contra: Atletica, nivel: Nivel | null) => `${window.location.origin}${enderecoDoJogo}?desafio=${noLink(quem)}-${noLink(contra)}-${nivel ?? 'medio'}`
