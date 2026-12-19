import type { ReactNode } from 'react'
import { cx } from '../../lib/cx'
import SectionLabel from './SectionLabel'

interface Props {
    children: ReactNode
    rotulo?: ReactNode
    subtitulo?: ReactNode
    /** Heading level; h2 by default. */
    nivel?: 1 | 2 | 3
    id?: string
    centralizado?: boolean
    sobreEscuro?: boolean
    className?: string
}

/** Section header: optional label, title (Archivo Black) and optional subtitle. */
export default function SectionTitle({ children, rotulo, subtitulo, nivel = 2, id, centralizado, sobreEscuro, className }: Props) {
    const Tag = `h${nivel}` as const
    return (
        <header className={cx('mb-10', centralizado && 'text-center', className)}>
            {rotulo && <SectionLabel sobreEscuro={sobreEscuro}>{rotulo}</SectionLabel>}
            <Tag id={id} className="m-0">{children}</Tag>
            {subtitulo && <p className={cx('mt-4 mb-0 max-w-[68ch] text-[17px]', centralizado && 'mx-auto', sobreEscuro ? 'text-leu-gray-400' : 'text-leu-gray-700')}>{subtitulo}</p>}
        </header>
    )
}
