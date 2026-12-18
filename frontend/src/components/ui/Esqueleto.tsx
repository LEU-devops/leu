import type { CSSProperties } from 'react'
import { cx } from '../../lib/cx'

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
    return <span aria-hidden="true" className={cx('block animate-brilho rounded-lg bg-size-[200%_100%] bg-linear-to-r', sobreEscuro ? 'from-leu-graphite via-leu-gray-700 to-leu-graphite' : 'from-leu-gray-100 via-leu-gray-200 to-leu-gray-100', className)} style={estilo} />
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
        <div className="grid grid-cols-[repeat(var(--cols-sm),minmax(0,1fr))] gap-5 sm:grid-cols-[repeat(var(--cols-md),minmax(0,1fr))] leu-md:grid-cols-[repeat(var(--cols-lg),minmax(0,1fr))]" style={estilo} role="status" aria-label="Carregando">
            {Array.from({ length: quantidade }, (_, i) => (
                <div key={i} className="flex flex-col gap-3">
                    {proporcao > 0 && <Esqueleto proporcao={proporcao} sobreEscuro={sobreEscuro} />}
                    {Array.from({ length: linhas }, (_, j) => (
                        <Esqueleto key={j} largura={j === 0 ? '70%' : '90%'} altura={j === 0 ? 20 : 14} sobreEscuro={sobreEscuro} />
                    ))}
                </div>
            ))}
        </div>
    )
}
