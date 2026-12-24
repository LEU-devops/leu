import type { ReactNode } from 'react'
import { cx } from '../../lib/cx'

const tons = {
    suave: 'bg-leu-red-soft text-leu-red',
    solido: 'bg-leu-red text-leu-paper',
    escuro: 'bg-leu-black text-leu-paper',
    neutro: 'bg-leu-gray-100 text-leu-gray-700',
}

/** Small uppercase seal, e.g. MASTER, PROJETO SOCIAL. */
export default function Badge({ children, tom = 'suave', className }: { children: ReactNode; tom?: 'suave' | 'solido' | 'escuro' | 'neutro'; className?: string }) {
    return <span className={cx('num inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-sm leading-[1.4] font-bold tracking-[1px] whitespace-nowrap uppercase', tons[tom], className)}>{children}</span>
}
