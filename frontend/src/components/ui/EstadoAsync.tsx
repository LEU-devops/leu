import type { ReactNode } from 'react'
import type { EstadoAsync as Estado } from '../../hooks/useAsync'
import { cx } from '../../lib/cx'
import Button from './Button'
import styles from './EstadoAsync.module.css'

export function Carregando({ rotulo = 'Carregando' }: { rotulo?: string }) {
    return (
        <div className={styles.estado} role="status" aria-live="polite">
            <span className={styles.spinner} aria-hidden="true" />
            <p>{rotulo}…</p>
        </div>
    )
}

export function Erro({ mensagem = 'Não foi possível carregar estas informações.', onTentarDeNovo, sobreEscuro }: { mensagem?: string; onTentarDeNovo?: () => void; sobreEscuro?: boolean }) {
    return (
        <div className={cx(styles.estado, sobreEscuro && styles.escuro)} role="alert">
            <p className={styles.titulo}>{mensagem}</p>
            {onTentarDeNovo && <Button variante={sobreEscuro ? 'contornoClaro' : 'contorno'} tamanho="sm" onClick={onTentarDeNovo}>Tentar de novo</Button>}
        </div>
    )
}

export function Vazio({ mensagem = 'Nada por aqui ainda.' }: { mensagem?: string }) {
    return (
        <div className={styles.estado}>
            <p>{mensagem}</p>
        </div>
    )
}

interface Props<T> {
    estado: Estado<T> & { recarregar?: () => void }
    children: (dados: T) => ReactNode
    /** Decides if the data counts as empty. Arrays: length 0 by default. */
    vazio?: (dados: T) => boolean
    mensagemVazio?: string
    mensagemErro?: string
    rotuloCarregando?: string
    /** Shown while loading instead of the spinner. */
    esqueleto?: ReactNode
    sobreEscuro?: boolean
}

/** Renders loading, error, empty or the content of a service call. */
export default function EstadoAsync<T>({ estado, children, vazio, mensagemVazio, mensagemErro, rotuloCarregando, esqueleto, sobreEscuro }: Props<T>) {
    if (estado.status === 'carregando') return esqueleto ? <>{esqueleto}</> : <Carregando rotulo={rotuloCarregando} />
    if (estado.status === 'erro') return <Erro mensagem={mensagemErro} onTentarDeNovo={estado.recarregar} sobreEscuro={sobreEscuro} />
    const estaVazio = vazio ? vazio(estado.dados) : Array.isArray(estado.dados) && estado.dados.length === 0
    if (estaVazio) return <Vazio mensagem={mensagemVazio} />
    return <>{children(estado.dados)}</>
}

/** True when a list finished loading empty: the section should hide itself. */
// eslint-disable-next-line react-refresh/only-export-components
export function listaVazia<T>(estado: Estado<T[]>): boolean {
    return estado.status === 'ok' && estado.dados.length === 0
}
