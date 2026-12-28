import type { SVGProps } from 'react'

interface Props extends Omit<SVGProps<SVGSVGElement>, 'stroke'> {
    size?: number | string
    stroke?: number
}

/** Jiu-jitsu is not in Tabler Icons: a knotted belt in the same style (24px grid, round ends, no fill). */
export default function IconeFaixa({ size = 24, stroke = 1.5, ...resto }: Props) {
    return (
        <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round" {...resto}>
            <path d="M9.5 7.2C7 7 5 6.6 3 6v4c2 .6 4 1 6.5 1.2" />
            <path d="M14.5 7.2C17 7 19 6.6 21 6v4c-2 .6 -4 1 -6.5 1.2" />
            <path d="M10.5 6h3a1 1 0 0 1 1 1v4.5a1 1 0 0 1 -1 1h-3a1 1 0 0 1 -1 -1v-4.5a1 1 0 0 1 1 -1z" />
            <path d="M9.7 12.2l-4.2 6.3l3.3 2.2l3.2 -4.8" />
            <path d="M14.3 12.2l4.2 6.3l-3.3 2.2l-5 -7.5" />
            <path d="M7 16.3l3.3 2.2" />
            <path d="M17 16.3l-3.3 2.2" />
        </svg>
    )
}
