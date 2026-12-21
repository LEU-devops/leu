import type { ReactNode } from 'react'
import { cx } from '../../lib/cx'

/** Section eyebrow, e.g. "NOSSA MISSÃO": Inter 13px, 700, uppercase, 2px tracking, red. */
export default function SectionLabel({ children, sobreEscuro, className }: { children: ReactNode; sobreEscuro?: boolean; className?: string }) {
    return <p className={cx('num m-0 mb-3 block font-body text-label leading-[1.3] font-bold tracking-label uppercase', sobreEscuro ? 'text-leu-red-on-dark' : 'text-leu-red', className)}>{children}</p>
}
