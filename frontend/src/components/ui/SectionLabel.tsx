import type { ReactNode } from 'react'
import { cx } from '../../lib/cx'

/** Small section label: normal case, weight 600, no letter-spacing. */
export default function SectionLabel({ children, sobreEscuro, className }: { children: ReactNode; sobreEscuro?: boolean; className?: string }) {
    return <p className={cx('num m-0 mb-3 block font-body text-label leading-[1.3] font-semibold', sobreEscuro ? 'text-leu-red-on-dark' : 'text-leu-red', className)}>{children}</p>
}
