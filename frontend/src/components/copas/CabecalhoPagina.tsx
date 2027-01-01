import type { ReactNode } from 'react'

/** Title of a page under /copas/live or /copas/marketing. The h1 is in the layout, so this is the h2. */
export default function CabecalhoPagina({ titulo, children }: { titulo: string; children?: ReactNode }) {
    return (
        <header>
            <h2 className="text-2xl leu-md:text-[28px]">{titulo}</h2>
            {children && <p className="mt-1.5 mb-0 max-w-[68ch] text-sm text-leu-gray-700">{children}</p>}
        </header>
    )
}
