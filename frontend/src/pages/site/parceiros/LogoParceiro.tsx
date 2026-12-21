import { cx } from '../../../lib/cx'
import { temDado } from '../../../lib/temDado'
import type { Imagem } from '../../../types/site'
import { Imagem as Img } from '../../../components/ui'

/**
 * Partner logo in a fixed-ratio white tile; nothing is drawn until there is one.
 * Decorative: every place that shows a logo also writes the partner's name.
 */
export default function LogoParceiro({ logo, nome, proporcao = 3 / 2, className }: { logo: Imagem | null; nome: string; proporcao?: number; className?: string }) {
    if (!temDado(logo?.url)) return null
    return (
        <Img
            imagem={logo ? { ...logo, alt: logo.alt || `Logo de ${nome}` } : null}
            ajuste="contain"
            proporcao={proporcao}
            decorativa
            className={cx('border border-leu-gray-200 bg-leu-paper', className)}
        />
    )
}
