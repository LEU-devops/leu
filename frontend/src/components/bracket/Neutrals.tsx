import TeamLogo from './TeamLogo'

interface Props {
    redator: string | null
    mesario: string | null
    /** Logo size classes. */
    logoClassName?: string
    className?: string
}

/** The neutral teams of a match (redator, then mesário): "N" and their logos; the names are in the tooltip. */
export default function Neutrals({ redator, mesario, logoClassName = 'h-3.5 w-3.5', className = '' }: Props) {
    if (!redator && !mesario) return null
    const title = `Neutras · Redator: ${redator ?? '—'} · Mesário: ${mesario ?? '—'}`
    return (
        <span className={`inline-flex shrink-0 items-center gap-0.5 ${className}`} title={title} aria-label={title}>
            <span className="text-[10px] font-bold text-leu-gray-700">N</span>
            {[redator, mesario].map((name, index) =>
                name ? <TeamLogo key={index} name={name} className={logoClassName} /> : <span key={index} className={`${logoClassName} shrink-0 rounded-full border border-dashed border-leu-gray-400`} />,
            )}
        </span>
    )
}
