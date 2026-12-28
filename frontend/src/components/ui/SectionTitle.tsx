import type { ReactNode } from 'react'
import { cx } from '../../lib/cx'
import TextoLongo from '../site/TextoLongo'

interface Props {
    children: ReactNode
    /** Kept for compatibility: the site no longer draws eyebrow labels above titles. */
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
export default function SectionTitle({ children, subtitulo, nivel = 2, id, centralizado, sobreEscuro, className }: Props) {
    const Tag = `h${nivel}` as const
    return (
        <header className={cx('mb-10 leu-md:mb-14', centralizado && 'text-center', !!subtitulo && !centralizado && 'leu-md:grid leu-md:grid-cols-[3fr_2fr] leu-md:items-end leu-md:gap-x-16', className)}>
            <Tag id={id} className="m-0">{children}</Tag>
            {subtitulo && <TextoLongo className={cx('mt-4 max-w-[68ch] text-lg leu-md:mt-0', centralizado && 'mx-auto', sobreEscuro ? 'text-leu-gray-400' : 'text-leu-gray-700')}>{subtitulo}</TextoLongo>}
        </header>
    )
}
