import type { Ref } from 'react'
import { IconBallBasketball, IconBallFootball, IconBallVolleyball } from '@tabler/icons-react'
import IconeHandebol from '../../../data/IconeHandebol'
import { cx } from '../../../lib/cx'
import type { Pagina } from './quadras'

/** The ball of each sport, the same drawings of the page Times. */
const bolas = { times: IconBallBasketball, campeonatos: IconBallFootball, social: IconBallVolleyball, atleticas: IconeHandebol }

/**
 * The ball of the play (useJogada.ts), which moves, grows with the height and turns, each in its own element. Invisible until
 * then. Flat and in line, as the court: `className` gives it the colour of the lit lines, and the black inside keeps them
 * from going through it.
 */
export default function BolaDaJogada({ ref, pagina, className }: { ref: Ref<HTMLDivElement>; pagina: Pagina | null; className: string }) {
    const Bola = bolas[pagina ?? 'times']
    return (
        <div ref={ref} aria-hidden="true" className={cx('pointer-events-none absolute top-1/2 left-1/2 z-2 opacity-0', className)}>
            <span className="block size-[clamp(20px,3.4cqw,38px)]">
                <span className="block size-full rounded-full bg-leu-black">
                    {/* The circle of the drawings has 18 of the 24 units: cut to it, with the line, the ball fills its place. */}
                    <Bola viewBox="2 2 20 20" stroke={2} className="block size-full" />
                </span>
            </span>
        </div>
    )
}
