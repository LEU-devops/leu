import type { ReactNode } from 'react'
import { cx } from '../../lib/cx'
import SectionLabel from './SectionLabel'
import styles from './Section.module.css'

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
        <header className={cx(styles.header, centralizado && styles.center, className)}>
            {rotulo && <SectionLabel sobreEscuro={sobreEscuro}>{rotulo}</SectionLabel>}
            <Tag id={id} className={styles.title}>{children}</Tag>
            {subtitulo && <p className={cx(styles.subtitle, sobreEscuro && styles.subtitleOnDark)}>{subtitulo}</p>}
        </header>
    )
}
