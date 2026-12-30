import { mandarLance, pedirRevanche, Recusa, sair, ver, type Lance, type Lugar, type Situacao } from './online'
import type { Lado, Peteleco, Retrato } from './regras'

/** What happens on the other device, for the table (mesa.ts) and for the screen (Partida.tsx). */
export interface Ouvinte {
    /** The table is still showing the last flick: the next one waits. */
    ocupada: () => boolean
    /** Until the next question to the server, in ms. */
    ritmo: () => number
    /** What comes next is of the other person: the question waits in the server for it, and it is seen here at once. */
    atento: () => boolean
    /** The two are in, with their atléticas. */
    aoEntrar: (s: Situacao) => void
    aoReceber: (jogada: Peteleco, fica: Retrato) => void
    aoAcertar: (fica: Retrato) => void
    aoRecomecar: (saida: Lado) => void
    /** The other person left, and the match does not exist any more. */
    aoSair: () => void
    /** The connection of here went down (true) or came back. */
    aoCair: (caiu: boolean) => void
}

export interface Ligacao {
    mandar: (jogada: Peteleco, depois: Retrato) => void
    revanche: () => void
    /** Erases the match. */
    sair: () => void
    /** Stops listening. */
    tirar: () => void
}

/** Keeps two devices in the same match: sends the flicks of here and asks the server, from time to time, for the ones of the other. */
export function ligar({ id, chave }: Lugar, { versao, casa, fora, rodada, lance }: Situacao, ouvinte: Ouvinte): Ligacao {
    let cheia = casa !== null && fora !== null
    /** The last flick that is on the table of here. -1: lost, the next answer puts everything in place. */
    let n = lance?.n ?? 0
    let envio: Lance | null = null
    let erros = 0
    let relogio = 0
    let ocupado = false
    let vivo = true
    /** The question that is waiting in the server, which a flick of here does not wait for. */
    let espera: AbortController | null = null
    let interrompida = false

    function aplicar(s: Situacao) {
        if (s.casa && s.fora && !cheia) {
            cheia = true
            ouvinte.aoEntrar(s)
        }
        if (s.rodada !== rodada || (n < 0 && !s.lance)) {
            rodada = s.rodada
            n = 0
            ouvinte.aoRecomecar(s.saida)
            // A flick that is already there is for the next question, when the table is free.
            if (s.lance) return
        } else if (s.lance && s.lance.n > n) {
            if (s.lance.n === n + 1) ouvinte.aoReceber(s.lance, s.lance.depois)
            else ouvinte.aoAcertar(s.lance.depois)
            n = s.lance.n
        }
        versao = s.versao
    }

    function acabar() {
        vivo = false
        espera?.abort()
        window.clearTimeout(relogio)
        document.removeEventListener('visibilitychange', voltou)
    }

    /** One question or one flick at a time, and then the next one is marked. */
    async function perguntar() {
        window.clearTimeout(relogio)
        if (!vivo || ocupado) return
        ocupado = true
        try {
            if (envio) {
                const vai = envio
                await mandarLance(id, { ...vai, chave, rodada })
                if (envio === vai) envio = null
            } else if (!ouvinte.ocupada() && document.visibilityState === 'visible') {
                espera = new AbortController()
                const s = await ver(id, versao, ouvinte.atento(), espera)
                if (s && vivo && !envio && !ouvinte.ocupada()) aplicar(s)
            }
            if (erros > 1 && vivo) ouvinte.aoCair(false)
            erros = 0
        } catch (erro) {
            const status = erro instanceof Recusa ? erro.status : 0
            if (!vivo) return
            if (interrompida) erros = 0
            else if (status === 404 || status === 403) {
                acabar()
                ouvinte.aoSair()
            } else if (status === 409 || status === 400) {
                envio = null
                versao = 0
                n = -1
            } else if (++erros === 2) ouvinte.aoCair(true)
        } finally {
            ocupado = interrompida = false
            espera = null
        }
        if (vivo) relogio = window.setTimeout(perguntar, erros ? Math.min(8000, 500 * 2 ** erros) : envio ? 0 : ouvinte.ocupada() || (document.visibilityState === 'visible' && ouvinte.atento()) ? 100 : ouvinte.ritmo())
    }
    /** Back from the conversation where the link was sent. */
    function voltou() { if (document.visibilityState === 'visible') perguntar() }

    document.addEventListener('visibilitychange', voltou)
    relogio = window.setTimeout(perguntar, ouvinte.ritmo())

    return {
        mandar(jogada, depois) {
            if (!vivo) return
            envio = { ...jogada, n: ++n, depois }
            if (espera) {
                interrompida = true
                espera.abort()
            }
            perguntar()
        },
        revanche() {
            // Refused: the other person asked for it first, and the answer is the same match.
            pedirRevanche(id, chave).catch(() => {}).then(perguntar)
        },
        sair() {
            if (!vivo) return
            acabar()
            sair(id, chave)
        },
        tirar: acabar,
    }
}
