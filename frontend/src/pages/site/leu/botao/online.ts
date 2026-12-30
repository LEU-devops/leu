import type { Lado, Peteleco, Retrato } from './regras'

/*
 * The online matches, as the server sees them (backend/src/modules/botao). It keeps one row for each match being played, with only the last
 * flick, and erases it when the match ends or somebody leaves. The atléticas are in the link and do not go to it.
 */

/** The place of this device in a match. It lives in the history of the tab, and nowhere else: opening the page again keeps it, closing the tab loses it. */
export interface Lugar { id: string; chave: string; eu: Lado }

export interface Lance extends Peteleco { n: number; depois: Retrato }
export interface Situacao {
    versao: number
    /** The two people are in. */
    cheia: boolean
    /** Goes up with every rematch. */
    rodada: number
    saida: Lado
    lance: Lance | null
}

/** The server answered, and it was no. 404: the match is over. 409: somebody was faster. */
export class Recusa extends Error {
    readonly status: number
    constructor(status: number) {
        super(`Online match: ${status}`)
        this.status = status
    }
}

const base = `${import.meta.env.VITE_API_URL ?? '/api'}/botao`
const ESPERA = 8000

async function pedir(caminho: string, corpo?: object, opcoes?: RequestInit): Promise<Response> {
    const desistir = new AbortController()
    const relogio = window.setTimeout(() => desistir.abort(), ESPERA)
    try {
        const envio = corpo && { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(corpo) }
        const resposta = await fetch(base + caminho, { signal: desistir.signal, ...envio, ...opcoes })
        if (!resposta.ok) throw new Recusa(resposta.status)
        return resposta
    } finally {
        window.clearTimeout(relogio)
    }
}

/** Whether the server has online matches. Without them, the game goes on with the computer and with two people on the same device. */
export const temOnline = (): Promise<boolean> => pedir('').then((r) => r.json()).then((r: { ok?: boolean }) => r.ok === true).catch(() => false)

export const criar = (): Promise<Lugar> => pedir('', {}).then((r) => r.json()).then((r: { id: string; chave: string }) => ({ ...r, eu: 0 }))
export const entrar = (id: string): Promise<Lugar> => pedir(`/${id}/entrar`, {}).then((r) => r.json()).then(({ chave }: { chave: string }) => ({ id, chave, eu: 1 }))
/** null: nothing new since `versao`. */
export const ver = (id: string, versao?: number): Promise<Situacao | null> => pedir(`/${id}${versao ? `?v=${versao}` : ''}`).then((r) => (r.status === 204 ? null : r.json()))
export const mandarLance = (id: string, corpo: Lance & { chave: string; rodada: number }) => pedir(`/${id}/lances`, corpo)
export const pedirRevanche = (id: string, chave: string) => pedir(`/${id}/revanche`, { chave })
/** Erases the match. It still goes when the page is closing. */
export const sair = (id: string, chave: string) => pedir(`/${id}/sair`, { chave }, { keepalive: true }).then(() => {}, () => {})
