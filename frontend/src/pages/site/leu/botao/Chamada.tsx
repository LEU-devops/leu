import { useEffect, useRef, type ReactNode } from 'react'
import { cx } from '../../../../lib/cx'
import { menosMovimento } from '../../../../lib/rolar'
import { SOBE } from '../cena'

/** Words in the middle of the table, over the faded buttons, as the shout of a goal: who challenges, who is awaited, who left. `children`: what can be done, which for `longo` is more, under a smaller title. */
export default function Chamada({ titulo, dica, some = false, longo = false, children }: { titulo: string; dica?: string; some?: boolean; longo?: boolean; children?: ReactNode }) {
    const caixa = useRef<HTMLDivElement>(null)
    useEffect(() => {
        if (!menosMovimento()) caixa.current?.animate([{ opacity: 0, scale: 2.4, easing: SOBE }, { opacity: 1, scale: 1 }], 260)
    }, [])
    return (
        <div data-chamada inert={some} className={cx('pointer-events-none absolute inset-0 z-3 grid place-items-center transition-[opacity,scale] duration-200', some && 'scale-90 opacity-0')}>
            <div ref={caixa} className="grid justify-items-center gap-3 text-center">
                <span className={cx('condensada recortado font-extrabold text-balance uppercase', longo ? 'text-[clamp(34px,6.4cqw,72px)]' : 'max-w-[8em] text-[clamp(44px,9.5cqw,112px)] leu-md:max-w-none', 'leading-[0.95]')}>{titulo}</span>
                {dica && <span className="recortado max-w-[min(24em,88cqw)] text-[clamp(17px,2.2cqw,24px)] leading-tight font-semibold text-balance">{dica}</span>}
                {children && <div className="pointer-events-auto mt-1 flex flex-wrap justify-center gap-2.5">{children}</div>}
            </div>
        </div>
    )
}
