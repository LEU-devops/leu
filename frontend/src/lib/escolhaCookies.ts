/**
 * What the visitor answered in the cookies notice (AvisoCookies). Nothing optional is written before a yes, and a no erases it.
 * The Política de Cookies (/cookies) states these names and this term: change them together.
 */
export type EscolhaCookies = 'aceitos' | 'rejeitados'

/** What the browser only keeps with a yes. */
export const chavesOpcionais = { edicaoDaCopa: 'leu_copa_edition' } as const

const CHAVE = 'leu_cookies'
const VALIDADE_MS = 365 * 24 * 60 * 60 * 1000
/** Goes up when the site starts to keep something optional that the notice did not mention: everybody is asked again. */
const VERSAO = 1

const ouvintes = new Set<() => void>()
/** Also kept here, so that the notice closes where the browser stores nothing. */
let atual = ler()
if (atual !== 'aceitos') apagarOpcionais()

function ler(): EscolhaCookies | null {
    try {
        const { escolha, versao, ate } = (JSON.parse(localStorage.getItem(CHAVE) ?? 'null') ?? {}) as { escolha?: unknown; versao?: unknown; ate?: unknown }
        if ((escolha === 'aceitos' || escolha === 'rejeitados') && versao === VERSAO && typeof ate === 'number' && ate > Date.now()) return escolha
        localStorage.removeItem(CHAVE)
    } catch {
        // Not readable, or storage blocked: ask again.
    }
    return null
}

function apagarOpcionais() {
    try {
        Object.values(chavesOpcionais).forEach((chave) => localStorage.removeItem(chave))
    } catch {
        // Nothing was stored.
    }
}

function mudar(nova: EscolhaCookies | null) {
    atual = nova
    if (nova !== 'aceitos') apagarOpcionais()
    ouvintes.forEach((avisar) => avisar())
}

export const escolhaAtual = () => atual

export function escolherCookies(escolha: EscolhaCookies) {
    try {
        localStorage.setItem(CHAVE, JSON.stringify({ escolha, versao: VERSAO, ate: Date.now() + VALIDADE_MS }))
    } catch {
        // Private mode: the answer is only valid for this visit.
    }
    mudar(escolha)
}

/** Forgets the answer and what depended on it: the notice comes back. */
export function esquecerEscolha() {
    try {
        localStorage.removeItem(CHAVE)
    } catch {
        // Nothing was stored.
    }
    mudar(null)
}

/** Warns about every change, also the ones made in another tab. */
export function ouvirEscolha(avisar: () => void) {
    const deOutraAba = (evento: StorageEvent) => {
        if (evento.key !== CHAVE && evento.key !== null) return
        atual = ler()
        avisar()
    }
    ouvintes.add(avisar)
    window.addEventListener('storage', deOutraAba)
    return () => {
        ouvintes.delete(avisar)
        window.removeEventListener('storage', deOutraAba)
    }
}
