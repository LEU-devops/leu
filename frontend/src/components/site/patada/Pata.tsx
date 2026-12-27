import type { SVGProps } from 'react'
import { cx } from '../../../lib/cx'
import { dedos, palma, tela } from './desenhoDaPata'

/** The paw of the LEU logo, in the colour of the text around it. Decorative: whoever uses it says what it does. `children`: what its colours need, like a gradient. */
export default function Pata({ className, children, ...resto }: SVGProps<SVGSVGElement>) {
    return (
        <svg data-pata viewBox={`0 0 ${tela.largura} ${tela.altura}`} className={cx('overflow-visible fill-current', className)} aria-hidden="true" focusable="false" {...resto}>
            {children}
            {palma.map((d) => <path key={d} d={d} />)}
            {dedos.map(({ garra, dedo }) => (
                <g key={dedo} data-dedo className="[transform-box:view-box]">
                    <path d={dedo} />
                    <path data-garra d={garra} className="origin-bottom [transform-box:fill-box]" />
                </g>
            ))}
        </svg>
    )
}
