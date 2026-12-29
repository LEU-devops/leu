import { useState } from 'react'
import { escolhaDoMotivo, montarMensagem, type Escolha } from '../../../content/mensagemParaTime'
import { copiar } from '../../../lib/copiar'

interface Mensagem {
    /** What is in the field. */
    texto: string
    /** What the site wrote, to know if the person changed it. */
    pronta: string
}

/**
 * The ready message to a team: what was picked, the text and the copy. It lives in the page of the team and not in the window
 * (MensagemParaTime), so closing the window by accident loses nothing.
 */
export function useMensagemParaTime(time: { id: string; nome: string }) {
    const [escolha, setEscolha] = useState<Escolha>({ motivo: '', opcao: '' })
    /** Picked over a text the person changed: waits for them to say if it can be replaced. */
    const [pendente, setPendente] = useState<Escolha | null>(null)
    const [mensagem, setMensagem] = useState<Mensagem>({ texto: '', pronta: '' })
    const [copia, setCopia] = useState<'copiada' | 'falhou' | 'vazia' | null>(null)

    const mudou = mensagem.texto.trim() !== '' && mensagem.texto !== mensagem.pronta

    function aplicar(nova: Escolha) {
        const pronta = montarMensagem(time, nova)
        setEscolha(nova)
        setPendente(null)
        setMensagem({ texto: pronta, pronta })
        setCopia(null)
    }

    function escolher(nova: Escolha) {
        if (nova.motivo === escolha.motivo && nova.opcao === escolha.opcao) setPendente(null)
        else if (mudou) setPendente(nova)
        else aplicar(nova)
    }

    return {
        /** What the two lists show. */
        escolha: pendente ?? escolha,
        /** What the message is about. */
        assunto: escolha,
        perguntar: pendente !== null,
        texto: mensagem.texto,
        temMensagem: mensagem.pronta !== '',
        copia,
        escolherMotivo: (id: string) => escolher(escolhaDoMotivo(id)),
        escolherOpcao: (opcao: string) => escolher({ motivo: (pendente ?? escolha).motivo, opcao }),
        trocar: () => { if (pendente) aplicar(pendente) },
        manter: () => setPendente(null),
        escrever(texto: string) {
            setMensagem((m) => ({ ...m, texto }))
            setCopia(null)
        },
        aoAbrir: () => setCopia(null),
        /** Call it in the click. False when there is nothing to copy. */
        copiar(): boolean {
            setPendente(null)
            if (!mensagem.texto.trim()) {
                setCopia('vazia')
                return false
            }
            void copiar(mensagem.texto).then((deu) => setCopia(deu ? 'copiada' : 'falhou'))
            return true
        },
    }
}

export type MensagemDoTime = ReturnType<typeof useMensagemParaTime>
