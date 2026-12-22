import { useState } from 'react'
import { cx } from '../../../lib/cx'
import { temDado } from '../../../lib/temDado'
import type { Imagem } from '../../../types/site'

interface Props {
    logo: Imagem | null
    nome: string
    /** Tile background; white logos need a dark one, the Cheers one its own red. Default white. */
    fundo?: string
    proporcao?: number
    className?: string
}

/**
 * Partner logo, whole (never cropped), centred in a fixed-ratio tile whose background suits the logo.
 * Nothing is drawn until there is a file or if it fails to load. Decorative: every place that shows a
 * logo also writes the partner's name.
 */
export default function LogoParceiro({ logo, fundo = '#FFFFFF', proporcao = 3 / 2, className }: Props) {
    const [falhou, setFalhou] = useState(false)
    if (!temDado(logo?.url) || falhou) return null
    const claro = fundo.toUpperCase() === '#FFFFFF'
    return (
        <div
            className={cx('flex items-center justify-center overflow-hidden p-[12%]', claro && 'border border-leu-gray-200', className)}
            style={{ aspectRatio: proporcao, backgroundColor: fundo }}
        >
            <img
                src={logo!.url}
                alt=""
                loading="lazy"
                decoding="async"
                onError={() => setFalhou(true)}
                className="block max-h-full max-w-full object-contain"
            />
        </div>
    )
}
