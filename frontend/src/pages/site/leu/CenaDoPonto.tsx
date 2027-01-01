import { cx } from '../../../lib/cx'
import { gritos, type Pagina } from './quadras'
import RastroDaBola from './RastroDaBola'

/** Strokes that leave the place of the point: all round it or, at the goals, on the edge of the court, only to the inside. */
const emVolta = Array.from({ length: 12 }, (_, i) => i * 30 + 15)
const paraDentro = [96, 117, 138, 159, 180, 201, 222, 243, 264]
const riscos: Record<Pagina, readonly number[]> = { times: emVolta, campeonatos: paraDentro, social: emVolta, atleticas: paraDentro }

/** From the ball out, one long and one short, in the 120 x 120 drawing with the point in the middle. */
function risco(graus: number, i: number) {
    const [x, y] = [Math.cos((graus * Math.PI) / 180), Math.sin((graus * Math.PI) / 180)]
    const ate = i % 2 ? 45 : 60
    return `M${(x * 29).toFixed(1)} ${(y * 29).toFixed(1)}L${(x * ate).toFixed(1)} ${(y * ate).toFixed(1)}`
}

/**
 * What the finish of a play adds to the court, invisible until then (useJogada.ts): the
 * trail of the ball, the strokes of the point and the shout, in the place of the LEU of the centre. `nome`: the atlética that scores, in the button football.
 * `grande`: a bigger shout, when the whole court is for it. `className`: the colour of the lit lines.
 */
export default function CenaDoPonto({ pagina, nome, grande, className }: { pagina: Pagina | null; nome?: string; grande?: boolean; className?: string }) {
    const esporte = pagina ?? 'times'
    return (
        <div aria-hidden="true" className={cx('pointer-events-none absolute inset-0 z-2', className)}>
            {/* The button football has its own, under the buttons. */}
            {!grande && <svg className="absolute inset-0 size-full overflow-visible text-leu-red-vivo"><RastroDaBola /></svg>}
            <svg data-cena="estouro" viewBox="-60 -60 120 120" fill="none" className="absolute top-1/2 left-1/2 size-[clamp(84px,12cqw,144px)] overflow-visible text-leu-paper opacity-0">
                {riscos[esporte].map((graus, i) => <path key={`${esporte} ${graus}`} d={risco(graus, i)} pathLength={1} stroke="currentColor" strokeWidth={3.4} strokeDasharray="1 3" strokeDashoffset={1.02} />)}
            </svg>
            <span className="absolute top-1/2 left-1/2 -translate-1/2">
                <span data-cena="grito" className={cx('condensada recortado block leading-none font-extrabold whitespace-nowrap text-leu-paper uppercase opacity-0', grande ? 'text-[clamp(40px,9.5cqw,112px)]' : 'text-[clamp(34px,7.5cqw,74px)]')}>{nome ? `${gritos[esporte]} ${nome}!` : `${gritos[esporte]}!`}</span>
            </span>
        </div>
    )
}
