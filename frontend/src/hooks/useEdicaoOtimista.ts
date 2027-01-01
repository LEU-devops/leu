import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { avisarFalha, enfileirar, impedirRepeticao } from '../lib/salvamentos'

/** Uma mudança que aparece na tela antes de o servidor confirmar. */
export interface Edicao<T> {
    /** Como a tela fica com a mudança. Não pode falhar se o dado mudou no meio do caminho: nesse caso, devolve `atual`. */
    aplicar: (atual: T) => T
    /** Salva e devolve o estado do servidor. Recebe o último estado confirmado, sem as mudanças que falharam. */
    salvar: (atual: T) => Promise<T>
    /** O que dizer de uma recusa do servidor; `null` quando ele não respondeu ou quebrou. */
    mensagemErro: (erro: unknown) => string
}

export type Editar<T> = (edicao: Edicao<T>) => void

/** A mudança não chegou a ser enviada, porque a situação mudou. A mensagem aparece como está. */
export class EdicaoRecusada extends Error {}

interface Estado<T> {
    confirmado: T | null
    pendentes: { id: number, aplicar: (atual: T) => T }[]
}

/** Sem internet ou com o servidor fora do ar, repetir pode funcionar; uma recusa do servidor se repetiria. */
function valeRepetir(erro: unknown): boolean {
    return erro instanceof TypeError || (erro instanceof Error && /status: 5\d\d/.test(erro.message))
}

/**
 * Dados editáveis com resposta imediata: `dados` é o último estado do servidor com as mudanças
 * pendentes por cima. Se uma falha, só ela sai da tela, com um aviso (`AvisosSalvamento`).
 * `recarregar` busca o estado do servidor depois de uma falha, quando não se sabe o que foi salvo.
 */
export function useEdicaoOtimista<T>(recarregar: () => Promise<T>) {
    const [estado, setEstado] = useState<Estado<T>>({ confirmado: null, pendentes: [] })
    const confirmado = useRef<T | null>(null)
    const proximoId = useRef(1)
    const [dono] = useState(() => ({}))
    const montado = useRef(false)

    useEffect(() => {
        montado.current = true
        return () => {
            montado.current = false
            impedirRepeticao(dono)
        }
    }, [dono])

    /** Troca o estado do servidor; com `concluida`, a mudança sai das pendentes na mesma atualização, sem piscar. */
    const confirmar = useCallback((dados: T, concluida?: number) => {
        confirmado.current = dados
        setEstado((atual) => ({ confirmado: dados, pendentes: atual.pendentes.filter((p) => p.id !== concluida) }))
    }, [])

    const editar = useCallback<Editar<T>>((edicao) => {
        function enviar(repetindo: boolean) {
            const id = proximoId.current++
            setEstado((atual) => ({ ...atual, pendentes: [...atual.pendentes, { id, aplicar: edicao.aplicar }] }))
            enfileirar(async () => {
                try {
                    // Outras mudanças podem ter sido feitas desde a falha: repete em cima do estado de agora.
                    if (repetindo) confirmar(await recarregar())
                    confirmar(await edicao.salvar(confirmado.current!), id)
                } catch (erro) {
                    setEstado((atual) => ({ ...atual, pendentes: atual.pendentes.filter((p) => p.id !== id) }))
                    avisarFalha({
                        texto: erro instanceof EdicaoRecusada ? erro.message : edicao.mensagemErro(valeRepetir(erro) ? null : erro),
                        repetir: montado.current && valeRepetir(erro) ? () => enviar(true) : undefined,
                        dono,
                    })
                    await recarregar().then((dados) => confirmar(dados), () => undefined)
                }
            })
        }
        enviar(false)
    }, [confirmar, dono, recarregar])

    const dados = useMemo(
        () => (estado.confirmado === null ? null : estado.pendentes.reduce<T>((atual, p) => p.aplicar(atual), estado.confirmado)),
        [estado],
    )

    return { dados, confirmado: estado.confirmado, salvando: estado.pendentes.length > 0, definir: confirmar, editar }
}
