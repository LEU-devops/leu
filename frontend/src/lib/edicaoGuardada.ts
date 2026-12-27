import { chavesOpcionais, escolhaAtual } from './escolhaCookies'

/**
 * The Copa edition the visitor picked, kept in the browser for twelve months after the last choice, only for who accepted the optional cookies.
 * The Política de Cookies (/cookies) states this name and this term: change them together.
 */
const CHAVE = chavesOpcionais.edicaoDaCopa
const VALIDADE_MS = 365 * 24 * 60 * 60 * 1000

export function guardarEdicao(id: number) {
    if (escolhaAtual() !== 'aceitos') return
    try {
        localStorage.setItem(CHAVE, JSON.stringify({ id, ate: Date.now() + VALIDADE_MS }))
    } catch {
        // Private mode: the choice just is not remembered.
    }
}

export function apagarEdicao() {
    try {
        localStorage.removeItem(CHAVE)
    } catch {
        // Nothing was stored.
    }
}

export function lerEdicao(): number | null {
    try {
        const lido: unknown = JSON.parse(localStorage.getItem(CHAVE) ?? 'null')
        // Before it had a term, only the number was stored: the twelve months start now.
        if (typeof lido === 'number' && Number.isInteger(lido) && lido > 0) {
            guardarEdicao(lido)
            return lido
        }
        const { id, ate } = (lido ?? {}) as { id?: unknown; ate?: unknown }
        if (typeof id === 'number' && typeof ate === 'number' && ate > Date.now()) return id
    } catch {
        // Not readable: drop it.
    }
    apagarEdicao()
    return null
}
