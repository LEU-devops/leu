import type { ReactNode } from 'react'
import { cx } from '../../lib/cx'

interface Props {
    href: string
    /** Name of the network, shown as a tooltip. */
    nome: string
    /** Read by screen readers, e.g. "Instagram @basqueteleu". */
    descricao: string
    icone: ReactNode
    className?: string
}

/** Social network link shown only as its icon, with no frame, like the ones in the footer. */
export default function LinkRede({ href, nome, descricao, icone, className }: Props) {
    return (
        <a
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            title={nome}
            className={cx('inline-flex size-12 shrink-0 items-center justify-center text-inherit transition-[color,transform] duration-300 ease-elastico hover:-translate-y-1', className)}
        >
            {icone}
            <span className="sr-only">{descricao} (abre em nova aba)</span>
        </a>
    )
}
