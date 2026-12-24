import type { ReactNode } from 'react'
import { cx } from '../../../../lib/cx'

/** Section of the page. `principal`: the ones that carry the results, with a larger title and more air. The others have the title on the left. */
export default function Secao({ id, titulo, principal, empilhada = principal, children }: { id: string; titulo: string; principal?: boolean; empilhada?: boolean; children: ReactNode }) {
    return (
        <section aria-labelledby={id} className={cx('grid gap-6 py-10', principal ? 'leu-md:py-20' : 'leu-md:py-12', !empilhada && 'leu-md:grid-cols-[280px_minmax(0,1fr)] leu-md:gap-12')}>
            <h2 id={id} className="m-0 text-[length:28px] leu-md:text-[length:32px]">{titulo}</h2>
            <div className="min-w-0">{children}</div>
        </section>
    )
}
