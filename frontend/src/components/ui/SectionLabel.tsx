import type { ReactNode } from 'react'
import { cx } from '../../lib/cx'
import styles from './Section.module.css'

/** Section eyebrow, e.g. "NOSSA MISSÃO": Inter 13px, 700, uppercase, 2px tracking, red. */
export default function SectionLabel({ children, sobreEscuro, className }: { children: ReactNode; sobreEscuro?: boolean; className?: string }) {
    return <p className={cx(styles.label, sobreEscuro && styles.labelOnDark, className)}>{children}</p>
}
