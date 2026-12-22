import { useState, type CSSProperties } from 'react'
import { cx } from '../../lib/cx'
import type { Atletica } from '../../types/site'

interface Props {
    atletica: Pick<Atletica, 'sigla' | 'escudo'>
    /** Diameter in px. Leave out to size it from CSS through the --tamanho variable (className). */
    tamanho?: number
    /** Decorative when the sigla/name is already written next to it. */
    decorativo?: boolean
    /** Only the shield, without the white circle and border (the sigla fallback takes the text colour). */
    semMoldura?: boolean
    className?: string
}

/** Atlética shield in a circle; shows the sigla when there is no shield (or it fails to load). */
export default function EscudoAtletica({ atletica, tamanho, decorativo, semMoldura, className }: Props) {
    const [falhou, setFalhou] = useState(false)
    const estilo = tamanho ? ({ '--tamanho': `${tamanho}px` } as CSSProperties) : undefined
    const temImagem = atletica.escudo && !falhou
    return (
        <span className={cx('box-border inline-flex size-[var(--tamanho,64px)] shrink-0 items-center justify-center overflow-hidden', !semMoldura && 'rounded-full border border-leu-gray-200 bg-leu-paper', className)} style={estilo}>
            {temImagem ? (
                <img
                    src={atletica.escudo!.url}
                    alt={decorativo ? '' : atletica.escudo!.alt}
                    width={tamanho ?? 128}
                    height={tamanho ?? 128}
                    loading="lazy"
                    decoding="async"
                    onError={() => setFalhou(true)}
                    className={cx('object-contain', semMoldura ? 'size-full' : 'size-[78%]')}
                />
            ) : (
                <span className={cx('font-display font-extrabold text-[length:calc(var(--tamanho,64px)*0.24)] leading-none', !semMoldura && 'text-leu-black')} aria-hidden={decorativo || undefined}>{atletica.sigla}</span>
            )}
        </span>
    )
}
