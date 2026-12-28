import { PLACEMENT_COLORS } from '../../utils/awards'

interface IconProps {
    color?: string
    className?: string
}

/** Individual award (an athlete's placement). The ribbon uses the LEU reds. */
export function MedalIcon({ color = PLACEMENT_COLORS.none, className = 'h-7 w-7' }: IconProps) {
    return (
        <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="M7 2h4l2 6H9L7 2z" fill="#c10000" />
            <path d="M17 2h-4l-2 6h4l2-6z" fill="#930000" />
            <circle cx="12" cy="15" r="6.5" fill={color} />
            <circle cx="12" cy="15" r="4.5" fill="none" stroke="rgb(0 0 0 / 0.25)" strokeWidth="1.2" />
            <path d="M12 12.3l.85 1.75 1.9.27-1.38 1.33.33 1.9L12 16.65l-1.7.9.33-1.9-1.38-1.33 1.9-.27z" fill="rgb(0 0 0 / 0.3)" />
        </svg>
    )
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
