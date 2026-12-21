import type { SVGProps } from 'react'

interface Props extends Omit<SVGProps<SVGSVGElement>, 'stroke'> {
    size?: number | string
    stroke?: number
}

/** Handball is not in Tabler Icons: same style (24px grid, 1.5px stroke, round ends, no fill). A player throwing a ball. */
export default function IconeHandebol({ size = 24, stroke = 1.5, ...resto }: Props) {
    return (
        <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round" {...resto}>
            <circle cx="7" cy="5" r="2" />
            <path d="M7 8v5" />
            <path d="M7 9.5l4.5-2.5" />
            <path d="M7 13l-2.5 6" />
            <path d="M7 13l4 6" />
            <circle cx="17" cy="6" r="2.5" />
            <path d="M15.2 7.8l3.6-3.6" />
        </svg>
    )
}
