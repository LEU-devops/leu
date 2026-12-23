import type { ReactNode } from 'react'
import { cx } from '../../lib/cx'
import { tituloSecao } from './estilosPagina'

/** Section of a detail page: title on the left and content on the right (one under the other on small screens, or always when `empilhada`). */
export default function Secao({ titulo, id, empilhada, children }: { titulo: string; id: string; empilhada?: boolean; children: ReactNode }) {
    return (
        <section aria-labelledby={id} className={cx('grid gap-6', !empilhada && 'leu-md:grid-cols-[280px_minmax(0,1fr)] leu-md:gap-12')}>
            <h2 id={id} className={tituloSecao}>{titulo}</h2>
            <div className="min-w-0">{children}</div>
        </section>
    )
}
