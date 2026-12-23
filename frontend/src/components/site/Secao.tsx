import type { ReactNode } from 'react'
import { tituloSecao } from './estilosPagina'

/** Section of a detail page: title on the left and content on the right (one under the other on small screens). */
export default function Secao({ titulo, id, children }: { titulo: string; id: string; children: ReactNode }) {
    return (
        <section aria-labelledby={id} className="grid gap-6 leu-md:grid-cols-[280px_minmax(0,1fr)] leu-md:gap-12">
            <h2 id={id} className={tituloSecao}>{titulo}</h2>
            <div className="min-w-0">{children}</div>
        </section>
    )
}
