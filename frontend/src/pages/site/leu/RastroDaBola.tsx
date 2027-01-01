import { useId, type Ref } from 'react'

/** How it fades, from the ball to the end. */
const COMETA = [[0, 1], [0.35, 1], [0.65, 0.65], [1, 0]] as const

/** The trail of the ball, empty until it runs (rastro.ts), in the colour of the text around it. Inside an `svg`. */
export default function RastroDaBola({ ref, transform }: { ref?: Ref<SVGGElement>; transform?: string }) {
    const cores = useId()
    return (
        <g ref={ref} data-cena="rastro" transform={transform}>
            <radialGradient id={cores} gradientUnits="userSpaceOnUse">
                {COMETA.map(([onde, forca]) => <stop key={onde} offset={onde} stopColor="currentColor" stopOpacity={forca} />)}
            </radialGradient>
            <path fill={`url(#${cores})`} />
        </g>
    )
}
