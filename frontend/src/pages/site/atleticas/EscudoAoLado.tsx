import type { CSSProperties, Ref } from 'react'
import { desenhoDoEscudo, mascoteDoEscudo } from '../../../data/atleticas'
import { cx } from '../../../lib/cx'
import type { Atletica } from '../../../types/site'
import LogoAtletica from './LogoAtletica'
import { naCor } from './naCor'

/**
 * The giant shield that comes out of the small one and opens on the plain colour of an atlética, beside the text, always with
 * the face of the mascot showing (`mascoteDoEscudo`). It goes in a `@container`, behind what is written. `espera`: when it
 * comes in, in ms; null, it is just there. `className`: --lado (size), --centro (where its middle is) and --comeco (up to
 * where it is hidden, for the text to be easy to read).
 */
export default function EscudoAoLado({ atletica, espera, className, ref }: { atletica: Atletica; espera: number | null; className: string; ref?: Ref<HTMLSpanElement> }) {
    const { filtro } = naCor(atletica)
    // A shield that was sent by the atlética has not been measured: the middle of its image is the best guess.
    const daCasa = atletica.escudo?.url.startsWith('/logos/')
    const { x, y, diametro } = (daCasa && desenhoDoEscudo[atletica.siglaCompleta]) || { x: 0.5, y: 0.5, diametro: 1 }
    const { x: mx, y: my, tamanho = 1 } = (daCasa && mascoteDoEscudo[atletica.siglaCompleta]) || { x, y }
    return (
        <span ref={ref} aria-hidden="true" className={cx('absolute inset-0 -z-1 overflow-hidden [mask-image:linear-gradient(90deg,transparent_var(--comeco),#000_calc(var(--comeco)+70px))]', className)}>
            <span style={{ animationDelay: `${espera ?? 0}ms` }} className={cx('absolute top-1/2 left-(--centro) block size-0 opacity-20 [--de:-60cqw]', espera !== null && 'motion-safe:animate-expandir')}>
                <span style={{ '--t': tamanho / diametro, translate: `${-mx * 100}% ${-my * 100}%` } as CSSProperties} className="absolute block aspect-square w-[calc(var(--lado)*var(--t))]">
                    <LogoAtletica atletica={atletica} className="size-full" style={filtro ? { filter: filtro } : undefined} />
                </span>
            </span>
        </span>
    )
}
