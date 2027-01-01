import { EVENT_FLAGS, type EventFlags } from '../../types/competition'

interface Props {
    value: EventFlags
    disabled?: boolean
    onChange: (flags: EventFlags) => void
}

/** The two independent checkboxes that say how an event scores. */
export default function EventFlagsFields({ value, disabled, onChange }: Props) {
    return (
        <>
            {EVENT_FLAGS.map((flag) => (
                <label key={flag.key} className="flex cursor-pointer items-center min-h-(--tap-min) gap-2 rounded-xl border border-leu-gray-200 bg-white px-3 text-sm font-semibold text-leu-black transition has-checked:border-leu-red has-checked:bg-leu-red-soft" title={flag.hint}>
                    <input
                        type="checkbox"
                        className="accent-leu-red"
                        checked={value[flag.key]}
                        disabled={disabled}
                        onChange={(e) => onChange({ ...value, [flag.key]: e.target.checked })}
                    />
                    {flag.label}
                </label>
            ))}
        </>
    )
}
