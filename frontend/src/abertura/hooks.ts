/**
 * Only for the build (paginas.tsx): there is no screen nor browser when the opening of a page is written, so these take the place
 * of the hooks with the same names. The site itself never uses this file.
 */
import { useRef } from 'react'
import type { EstadoAsync } from '../hooks/useAsync'

/** The screen that the opening is being written for. */
export interface Tela { largura: number; altura: number }
let tela: Tela = { largura: 390, altura: 844 }
export const usarTela = (nova: Tela) => { tela = nova }

/** Answers the media queries of the site; anything else would silently choose the wrong layout. */
function vale(condicao: string): boolean {
    const [, nome, valor] = /^\(([a-z-]+):\s*([^)]+)\)$/.exec(condicao.trim()) ?? []
    const px = parseFloat(valor) * (valor?.endsWith('rem') ? 16 : 1)
    if (nome === 'min-width') return tela.largura >= px
    if (nome === 'max-width') return tela.largura <= px
    if (nome === 'orientation') return valor === (tela.altura >= tela.largura ? 'portrait' : 'landscape')
    // Nothing moves before the site starts.
    if (nome === 'prefers-reduced-motion') return valor === 'reduce'
    throw new Error(`A abertura das páginas não conhece a regra de tela ${condicao}`)
}

export const useMediaQuery = (consulta: string) => consulta.split(',').some((parte) => parte.split(' and ').every(vale))

/** What each service answered. The first time a component asks, it is still loading; `chegarDados` waits, and the next time it is there. */
const respostas = new Map<() => Promise<unknown>, EstadoAsync<unknown>>()
const aCaminho = new Set<Promise<void>>()

export function useAsync(carregar: () => Promise<unknown>) {
    let estado = respostas.get(carregar)
    if (!estado) {
        estado = { status: 'carregando' }
        respostas.set(carregar, estado)
        // Without an answer (what comes from the server of the site), it stays as the visitor would see it at first: loading.
        aCaminho.add(carregar().then((dados) => { respostas.set(carregar, { status: 'ok', dados }) }, () => undefined))
    }
    return { ...estado, recarregar: () => undefined }
}

/** True when something arrived, and so the page has to be written again. */
export async function chegarDados(): Promise<boolean> {
    if (!aCaminho.size) return false
    const esperados = [...aCaminho]
    aCaminho.clear()
    await Promise.all(esperados)
    return true
}

export const useJustificado = () => useRef<HTMLParagraphElement>(null)
