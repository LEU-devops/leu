import type { CSSProperties } from 'react'
import { cx } from '../../lib/cx'
import styles from './Esqueleto.module.css'

interface BlocoProps {
    largura?: number | string
    altura?: number | string
    /** Width / height instead of a fixed height. */
    proporcao?: number
    redondo?: boolean
    sobreEscuro?: boolean
    className?: string
}

/** Gray shimmering block shown while data loads. Hidden from screen readers. */
export function Esqueleto({ largura = '100%', altura = 16, proporcao, redondo, sobreEscuro, className }: BlocoProps) {
    const estilo: CSSProperties = { width: largura, ...(proporcao ? { aspectRatio: proporcao } : { height: altura }), ...(redondo ? { borderRadius: '50%' } : {}) }
    return <span aria-hidden="true" className={cx(styles.bloco, sobreEscuro && styles.escuro, className)} style={estilo} />
}

interface GradeProps {
    quantidade?: number
    /** Columns on mobile / tablet / desktop. */
    colunas?: [number, number, number]
    proporcao?: number
    linhas?: number
    sobreEscuro?: boolean
}

/** Grid of card skeletons: image + text lines. Announces "Carregando" once. */
export function EsqueletoCards({ quantidade = 3, colunas = [1, 2, 3], proporcao = 4 / 3, linhas = 2, sobreEscuro }: GradeProps) {
    const estilo = { '--cols-sm': colunas[0], '--cols-md': colunas[1], '--cols-lg': colunas[2] } as CSSProperties
    return (
        <div className={styles.grade} style={estilo} role="status" aria-label="Carregando">
            {Array.from({ length: quantidade }, (_, i) => (
                <div key={i} className={styles.card}>
                    {proporcao > 0 && <Esqueleto proporcao={proporcao} sobreEscuro={sobreEscuro} />}
                    {Array.from({ length: linhas }, (_, j) => (
                        <Esqueleto key={j} largura={j === 0 ? '70%' : '90%'} altura={j === 0 ? 20 : 14} sobreEscuro={sobreEscuro} />
                    ))}
                </div>
            ))}
        </div>
    )
}
