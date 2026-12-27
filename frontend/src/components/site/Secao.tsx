import type { ReactNode } from 'react'
import { cx } from '../../lib/cx'
import { tituloSecao } from './estilosPagina'

/** Section of a detail page: title on the left and content on the right (one under the other on small screens, or always when `empilhada`). `aoLado` goes on the line of the title, at the other end. */
export default function Secao({ titulo, id, empilhada, aoLado, children }: { titulo: string; id: string; empilhada?: boolean; aoLado?: ReactNode; children: ReactNode }) {
    return (
        <section aria-labelledby={id} className={cx('grid gap-6', !empilhada && 'leu-md:grid-cols-[280px_minmax(0,1fr)] leu-md:gap-12')}>
            {aoLado ? (
                <div className="flex flex-wrap items-baseline justify-between gap-x-8 gap-y-3">
                    <h2 id={id} className={tituloSecao}>{titulo}</h2>
                    {aoLado}
                </div>
            ) : <h2 id={id} className={tituloSecao}>{titulo}</h2>}
            <div className="min-w-0">{children}</div>
        </section>
    )
}
