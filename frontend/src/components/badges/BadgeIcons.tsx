import { PLACEMENT_COLORS } from '../../utils/awards'

interface IconProps {
    color?: string
    className?: string
}

/** Team award. */
export function TrophyIcon({ color = PLACEMENT_COLORS.none, className = 'h-7 w-7' }: IconProps) {
    return (
        <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="M7 4H4v2a4 4 0 0 0 4 4M17 4h3v2a4 4 0 0 1-4 4" stroke={color} strokeWidth="1.8" strokeLinecap="round" />
            <path d="M7 3h10v6a5 5 0 0 1-10 0V3z" fill={color} />
            <path d="M10.5 14h3v3h-3z" fill={color} />
            <path d="M8 21h8l-1-4H9l-1 4z" fill={color} />
            <path d="M9.5 5.5v3" stroke="rgb(255 255 255 / 0.45)" strokeWidth="1.2" strokeLinecap="round" />
        </svg>
    )
}
