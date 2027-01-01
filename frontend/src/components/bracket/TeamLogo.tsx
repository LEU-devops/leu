import { logoPath } from './logos'

interface Props {
    name: string
    className?: string
}

/** Shows the team logo from public/logos, or the team initials when there is none. */
export default function TeamLogo(props: Props) {
    // Keyed by name so the candidate index restarts whenever the team changes.
    return <LogoImage key={props.name} {...props} />
}

function LogoImage({ name, className = 'h-7 w-7' }: Props) {
    const src = logoPath(name)

    if (!src) {
        return (
            <span className={`${className} inline-flex shrink-0 items-center justify-center rounded-full bg-leu-gray-200 text-[11px] font-semibold text-leu-gray-700`}>
                {name.slice(0, 2).toUpperCase()}
            </span>
        )
    }

    return (
        <img
            src={src}
            alt=""
            className={`${className} shrink-0 rounded-full object-contain`}
        />
    )
}
