import { useState } from 'react'
import { cx } from '../../lib/cx'
import type { Imagem as TipoImagem } from '../../types/site'
import FonteImagem from './FonteImagem'

const caixa = 'relative box-border flex w-full items-center justify-center overflow-hidden rounded-card-sm bg-leu-gray-100 text-center text-leu-gray-700'
const caixaEscura = 'bg-leu-graphite text-leu-gray-400'

interface PlaceholderProps {
    /** Caption shown until there is a photo, e.g. "[Foto do time]". */
    legenda?: string
    /** Width / height. Keeps the box size fixed so the layout does not jump. */
    proporcao?: number
    sobreEscuro?: boolean
    /** Hide from screen readers when the text next to it already says what it is. */
    decorativa?: boolean
    className?: string
}

/** Gray box with a caption, standing in for a photo. */
export default function PhotoPlaceholder({ legenda = '[Foto]', proporcao = 4 / 3, sobreEscuro, decorativa, className }: PlaceholderProps) {
    const a11y = decorativa ? { 'aria-hidden': true as const } : { role: 'img', 'aria-label': legenda }
    return (
        <div className={cx(caixa, sobreEscuro && caixaEscura, className)} style={{ aspectRatio: proporcao }} {...a11y}>
            <span className="px-4 py-3 text-caption font-semibold" aria-hidden="true">{legenda}</span>
        </div>
    )
}

interface ImagemProps extends PlaceholderProps {
    imagem: TipoImagem | null | undefined
    /** cover (photos) or contain (logos, shields). */
    ajuste?: 'cover' | 'contain'
    /** Load right away (above the fold); otherwise lazy. */
    prioritaria?: boolean
}

/**
 * Image with fixed aspect ratio and lazy loading. Falls back to the placeholder
 * when there is no image yet or it fails to load.
 */
export function Imagem({ imagem, legenda, proporcao, sobreEscuro, decorativa, className, ajuste = 'cover', prioritaria }: ImagemProps) {
    const [falhou, setFalhou] = useState(false)
    const razao = proporcao ?? imagem?.proporcao ?? 4 / 3
    if (!imagem || falhou) return <PhotoPlaceholder legenda={legenda ?? imagem?.alt} proporcao={razao} sobreEscuro={sobreEscuro} decorativa={decorativa} className={className} />
    return (
        <div className={cx(caixa, sobreEscuro && caixaEscura, className)} style={{ aspectRatio: razao }}>
            <FonteImagem
                imagem={imagem}
                alt={decorativa ? '' : imagem.alt}
                loading={prioritaria ? 'eager' : 'lazy'}
                decoding="async"
                className={cx('absolute inset-0 size-full object-cover', ajuste === 'contain' && 'box-border object-contain p-[8%]')}
                onError={() => setFalhou(true)}
            />
        </div>
    )
}
