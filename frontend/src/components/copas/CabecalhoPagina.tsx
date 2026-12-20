import type { ReactNode } from 'react'
import { SectionLabel } from '../ui'

/** Title of a page under /copas/live. The h1 is the edition, in CopaLayout, so this is the h2. */
export default function CabecalhoPagina({ rotulo, titulo, children }: { rotulo: string; titulo: string; children?: ReactNode }) {
    return (
        <header>
            <SectionLabel className="mb-2">{rotulo}</SectionLabel>
            <h2>{titulo}</h2>
            {children && <p className="mt-3 mb-0 max-w-[68ch] text-leu-gray-700">{children}</p>}
        </header>
    )
}
