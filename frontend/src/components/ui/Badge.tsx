import type { ReactNode } from 'react'
import { cx } from '../../lib/cx'
import styles from './Badge.module.css'

/** Small uppercase seal, e.g. MASTER, PROJETO SOCIAL. */
export default function Badge({ children, tom = 'suave', className }: { children: ReactNode; tom?: 'suave' | 'solido' | 'escuro' | 'neutro'; className?: string }) {
    return <span className={cx(styles.badge, styles[tom], className)}>{children}</span>
}
