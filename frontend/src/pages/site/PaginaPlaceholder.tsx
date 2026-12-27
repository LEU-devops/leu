import type { ReactNode } from 'react'
import { SectionTitle } from '../../components/ui'
import { usePageMeta } from '../../hooks/usePageMeta'
import { cx } from '../../lib/cx'

interface Props {
    titulo: string
    descricao: string
    rotulo?: string
    /** The header floats over this page: leave room for it. */
    sobMenu?: boolean
    /** Text shown under the title; defaults to "Em breve." */
    children?: ReactNode
}

/** Header + title + short note. Used by pages that are not built yet. */
export default function PaginaPlaceholder({ titulo, descricao, rotulo, sobMenu, children }: Props) {
    usePageMeta(titulo, descricao)
    return (
        <>
            <section data-capa className={cx('bg-leu-black py-(--section-y) text-leu-paper', sobMenu && 'pt-[calc(var(--section-y)+var(--header-h))]')}>
                <div className="container-site">
                    <SectionTitle nivel={1} rotulo={rotulo} sobreEscuro className="">{titulo}</SectionTitle>
                </div>
            </section>
            <section className="py-(--section-y) text-leu-gray-700 [&_p]:m-0 [&_p]:mb-6 [&_p]:max-w-[60ch]">
                <div className="container-site">{children ?? <p>Em breve.</p>}</div>
            </section>
        </>
    )
}
