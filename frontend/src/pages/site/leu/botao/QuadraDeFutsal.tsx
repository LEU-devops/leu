import { AREA, GOL } from './gol'

const { y0, y1, fundo } = GOL
const { raio: R } = AREA
const AREAS = [[20, R, 1], [1180, -R, 0]].map(([x, fora, giro]) => `M${x} ${AREA.y0 - R}A${R} ${R} 0 0 ${giro} ${x + fora} ${AREA.y0}V${AREA.y1}A${R} ${R} 0 0 ${giro} ${x} ${AREA.y1 + R}`).join('')
const ESCANTEIOS = 'M20 52A22 22 0 0 0 42 30M1158 30A22 22 0 0 0 1180 52M1180 588A22 22 0 0 0 1158 610M42 610A22 22 0 0 0 20 588'
const GOLS = `M20 ${y0}H${20 - fundo}V${y1}H20M1180 ${y0}H${1180 + fundo}V${y1}H1180`
const rede = (de: number) => [1, 2].map((n) => `M${de + (n * fundo) / 3} ${y0}V${y1}`).join('') + Array.from({ length: 11 }, (_, n) => `M${de} ${y0 + ((n + 1) * (y1 - y0)) / 12}h${fundo}`).join('')
const REDES = rede(20 - fundo) + rede(1180)

/** The futsal court of the button football, in red, with the goals in white: for the svg of the choice and of the match, in the 1200 x 640 board. `raio`: the centre circle, where only the LEU is: the halfway line stops at it. */
export default function QuadraDeFutsal({ raio }: { raio: number }) {
    return (
        <g className="fill-none stroke-leu-red-vivo">
            <path d={AREAS} className="fill-leu-red-vivo/10" />
            <path d={ESCANTEIOS} />
            <path d={`M20 30H1180V610H20zM600 30V${320 - raio}M600 ${320 + raio}V610`} />
            <circle cx="600" cy="320" r={raio} />
            <path d={REDES} strokeWidth="1.5" className="stroke-leu-paper/45" />
            <path d={GOLS} className="stroke-leu-paper" />
        </g>
    )
}
