import TeamLogo from '../bracket/TeamLogo'

interface Props {
    name: string
    active: boolean
    disabled?: boolean
    /** Being saved. */
    busy?: boolean
    title?: string
    onToggle: () => void
}

/** Switch that registers a team in a modality or takes it out. */
export default function TeamChip({ name, active, disabled = false, busy = false, title, onToggle }: Props) {
    return (
        <button
            type="button"
            role="switch"
            aria-checked={active}
            disabled={disabled || busy}
            title={title}
            onClick={onToggle}
            className={`flex cursor-pointer items-center gap-2 rounded-full border px-3.5 py-2 text-sm font-semibold transition hover:border-leu-black disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:border-leu-gray-200 ${
                active ? 'border-leu-gray-400 bg-white text-leu-black' : 'border-leu-gray-200 bg-leu-gray-100 text-leu-gray-700'
            }`}
        >
            <TeamLogo name={name} className={`h-5 w-5 ${active ? '' : 'opacity-50 grayscale'}`} />
            <span>{name}</span>
            <span aria-hidden className={`text-xs ${active ? 'text-leu-red' : 'text-leu-gray-700/80'}`}>{busy ? '…' : active ? '✓' : '+'}</span>
        </button>
    )
}
