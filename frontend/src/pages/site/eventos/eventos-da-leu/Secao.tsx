import type { ReactNode } from 'react'
import { cx } from '../../../../lib/cx'

/**
 * Section of the page of a LEU event. `principal`: the ones that carry the results, with the 56px title and 96px of air (36px and 64px
 * below leu-md). The others have 32px and 56px (28px and 40px), with the title on the left. The whole page uses at most
 * eight sizes of letter: h1, 56, 44, 32, 24, 22 (running text), 18 and 16.
 */
export default function Secao({ id, titulo, principal, empilhada = principal, children }: { id: string; titulo: string; principal?: boolean; empilhada?: boolean; children: ReactNode }) {
    return (
        <section aria-labelledby={id} className={cx('grid gap-6', principal ? 'py-16 leu-md:py-24' : 'py-10 leu-md:py-14', !empilhada && 'leu-md:grid-cols-[280px_minmax(0,1fr)] leu-md:gap-12')}>
            <h2 id={id} className={cx('m-0', principal ? 'text-[length:36px] leu-md:text-[length:56px]' : 'text-[length:28px] leu-md:text-[length:32px]')}>{titulo}</h2>
            <div className="min-w-0">{children}</div>
        </section>
    )
}
