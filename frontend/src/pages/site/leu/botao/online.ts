import type { Lado, Peteleco, Retrato } from './regras'

/*
 * The online matches, as the server sees them (backend/src/modules/botao). It keeps one row for each match being played, with only the last
 * flick and the atlética of each side, and erases it when the match ends or somebody leaves.
 */

/** The place of this device in a match. It lives in the history of the tab, and nowhere else: opening the page again keeps it, closing the tab loses it. */
export interface Lugar { id: string; chave: string; eu: Lado }

export interface Lance extends Peteleco { n: number; depois: Retrato }
export interface Situacao {
    versao: number
    /** The atlética of each side (noLink, in desafio.ts), or null while they have not chosen. Who made the match chooses first, and it begins with the second one. */
    casa: string | null
    fora: string | null
    /** Goes up with every rematch. */
    rodada: number
    saida: Lado
    lance: Lance | null
}

/** The server answered, and it was no. 404: the match is over. 409: somebody was faster to the place. */
export class Recusa extends Error {
    readonly status: number
    constructor(status: number) {
        super(`Online match: ${status}`)
        this.status = status
    }
}

const base = `${import.meta.env.VITE_API_URL ?? '/api'}/botao`
const ESPERA = 8000

async function pedir(caminho: string, corpo?: object, opcoes?: RequestInit, desistir = new AbortController()): Promise<Response> {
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
export const entrar = (id: string, atletica: string): Promise<Lugar> => pedir(`/${id}/entrar`, { atletica }).then((r) => r.json()).then(({ chave }: { chave: string }) => ({ id, chave, eu: 1 }))
/** The atlética of who made the match, chosen after sending the link. */
export const escolher = ({ id, chave }: Lugar, atletica: string) => pedir(`/${id}/atletica`, { chave, atletica })
/** null: nothing new since `versao`. `atento`: the server only answers when there is, or after some seconds; `desistir` ends the wait before that. */
export const ver = (id: string, versao = 0, atento = false, desistir?: AbortController): Promise<Situacao | null> => pedir(`/${id}${versao ? `?v=${versao}${atento ? '&espera=1' : ''}` : ''}`, undefined, undefined, desistir).then((r) => (r.status === 204 ? null : r.json()))
export const mandarLance = (id: string, corpo: Lance & { chave: string; rodada: number }) => pedir(`/${id}/lances`, corpo)
export const pedirRevanche = (id: string, chave: string) => pedir(`/${id}/revanche`, { chave })
/** Erases the match. It still goes when the page is closing. */
export const sair = (id: string, chave: string) => pedir(`/${id}/sair`, { chave }, { keepalive: true }).then(() => {}, () => {})
