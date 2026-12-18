import { cx } from '../../../lib/cx'
import type { Imagem } from '../../../types/site'
import { Imagem as Img } from '../../../components/ui'
import styles from './parceiros.module.css'

/**
 * Partner logo in a fixed-ratio white tile; caption "[Logo]" until there is one.
 * Decorative: every place that shows a logo also writes the partner's name.
 */
export default function LogoParceiro({ logo, nome, proporcao = 3 / 2, className }: { logo: Imagem | null; nome: string; proporcao?: number; className?: string }) {
    return (
        <Img
            imagem={logo ? { ...logo, alt: logo.alt || `Logo de ${nome}` } : null}
            ajuste="contain"
            proporcao={proporcao}
            legenda="[Logo]"
            decorativa
            className={cx(styles.logo, className)}
        />
    )
}
