import type { SVGProps } from 'react'

interface Props extends Omit<SVGProps<SVGSVGElement>, 'stroke'> {
    size?: number | string
    stroke?: number
}

/** Handball is not in Tabler Icons: a handball in the same style (24px grid, 1.5px stroke, round ends, no fill). Curved seams in three panels. */
export default function IconeHandebol({ size = 24, stroke = 1.5, ...resto }: Props) {
    return (
        <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round" {...resto}>
            <circle cx="12" cy="12" r="9" />
            <path d="M12 12Q9.2 7.2 12 3" />
            <path d="M12 12Q17.56 12 19.8 16.5" />
            <path d="M12 12Q9.24 16.82 4.2 16.5" />
        </svg>
    )
}
