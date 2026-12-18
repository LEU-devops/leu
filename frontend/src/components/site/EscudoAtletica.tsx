import { useState, type CSSProperties } from 'react'
import { cx } from '../../lib/cx'
import type { Atletica } from '../../types/site'
import styles from './EscudoAtletica.module.css'

interface Props {
    atletica: Pick<Atletica, 'sigla' | 'escudo'>
    /** Diameter in px. Leave out to size it from CSS through the --tamanho variable (className). */
    tamanho?: number
    /** Decorative when the sigla/name is already written next to it. */
    decorativo?: boolean
    className?: string
}

/** Atlética shield in a circle; shows the sigla when there is no shield (or it fails to load). */
export default function EscudoAtletica({ atletica, tamanho, decorativo, className }: Props) {
    const [falhou, setFalhou] = useState(false)
    const estilo = tamanho ? ({ '--tamanho': `${tamanho}px` } as CSSProperties) : undefined
    const temImagem = atletica.escudo && !falhou
    return (
        <span className={cx(styles.escudo, className)} style={estilo}>
            {temImagem ? (
                <img
                    src={atletica.escudo!.url}
                    alt={decorativo ? '' : atletica.escudo!.alt}
                    width={tamanho ?? 128}
                    height={tamanho ?? 128}
                    loading="lazy"
                    decoding="async"
                    onError={() => setFalhou(true)}
                />
            ) : (
                <span className={styles.sigla} aria-hidden={decorativo || undefined}>{atletica.sigla}</span>
            )}
        </span>
    )
}
