import { apelidoDe } from '../../../../data/atleticas'
import type { Atletica } from '../../../../types/site'
import type { Nivel } from './regras'

/*
 * The links that open a match. "?partida=x1y2z3w4" is one with who sent it, on the two devices (online.ts): nobody chose their atlética yet when it is
 * sent. "?desafio=feec-feagri-medio" is "Desafie uma atlética", a match with the computer with the two already chosen, for when there are no online
 * matches: nothing about it is stored.
 */

/** The page of the game (ChampionsLeuguePage.tsx). */
export const enderecoDoJogo = '/champions-leugue'

/** `times`: who opened the link and who challenges, by their places in the list. */
export interface Desafio { times: [number, number]; nivel: Nivel }

const niveis: readonly Nivel[] = ['facil', 'medio', 'dificil']
/** The atlética in the links and in the online matches: "feagri". */
export const noLink = (a: Atletica) => apelidoDe(a.siglaCompleta).toLowerCase()
export function acharPeloLink(atleticas: readonly Atletica[], nome: string | null): number | null {
    const i = atleticas.findIndex((a) => noLink(a) === nome)
    return i < 0 ? null : i
}

/** The challenge in the address of the page, or null when there is none or it makes no sense: the page opens as always. */
export function lerDesafio(busca: string, atleticas: readonly Atletica[]): Desafio | null {
    const [quem = null, contra = null, nivel] = (new URLSearchParams(busca).get('desafio') ?? '').toLowerCase().split('-')
    const [casa, fora] = [acharPeloLink(atleticas, contra), acharPeloLink(atleticas, quem)]
    return casa === null || fora === null || casa === fora ? null : { times: [casa, fora], nivel: niveis.find((n) => n === nivel) ?? 'medio' }
}

/** `nivel` null, a match of two people: who opens the link is alone, and plays with the computer. */
export const linkDoDesafio = (quem: Atletica, contra: Atletica, nivel: Nivel | null) => `${window.location.origin}${enderecoDoJogo}?desafio=${noLink(quem)}-${noLink(contra)}-${nivel ?? 'medio'}`

/** The online match in the address of the page. */
export function lerPartida(busca: string): string | null {
    const id = new URLSearchParams(busca).get('partida')
    return id && /^[\w-]{4,12}$/.test(id) ? id : null
}
/** The address of an online match, the same for the two devices. `contra`: who lost to whoever makes it, already marked for who opens the link, who can change it. */
export const enderecoDaPartida = (id: string, contra?: Atletica) => `${enderecoDoJogo}?partida=${id}${contra ? `&contra=${noLink(contra)}` : ''}`
export const lerContra = (busca: string, atleticas: readonly Atletica[]) => acharPeloLink(atleticas, new URLSearchParams(busca).get('contra'))
