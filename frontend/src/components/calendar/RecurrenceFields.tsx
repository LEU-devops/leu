import { WEEKDAY_INITIALS, WEEKDAY_SHORT, type RecurrenceState } from '../../utils/calendar'
import Select from '../Select'
import { INPUT_CLASS, LABEL_CLASS } from './TimingFields'

interface Props {
    value: RecurrenceState
    /** Weekday of the first occurrence, always repeated. */
    firstWeekday: number
    firstDay: string
    onChange: (value: RecurrenceState) => void
}

const INTERVALS = [1, 2, 3, 4].map((weeks) => ({ value: weeks, label: weeks === 1 ? 'Toda semana' : `A cada ${weeks} semanas` }))

export default function RecurrenceFields({ value, firstWeekday, firstDay, onChange }: Props) {
    function toggleDay(day: number) {
        const weekdays = value.weekdays.includes(day) ? value.weekdays.filter((item) => item !== day) : [...value.weekdays, day]
        onChange({ ...value, weekdays })
    }

    return (
        <fieldset className="space-y-3">
            <label className="flex cursor-pointer items-center gap-3 text-sm text-zinc-100">
                <input type="checkbox" className="accent-red-600" checked={value.enabled} onChange={(e) => onChange({ ...value, enabled: e.target.checked })} />
                Repetir semanalmente
            </label>

            {value.enabled ? (
                <div className="space-y-3 rounded-2xl border border-white/10 bg-white/[0.03] p-3">
                    <div>
                        <p className="mb-1.5 text-xs font-medium text-zinc-400">Dias</p>
                        <div className="flex gap-1.5">
                            {WEEKDAY_INITIALS.map((initial, day) => {
                                const fixed = day === firstWeekday
                                const active = fixed || value.weekdays.includes(day)
                                return (
                                    <button
                                        key={day}
                                        type="button"
                                        disabled={fixed}
                                        onClick={() => toggleDay(day)}
                                        aria-pressed={active}
                                        aria-label={WEEKDAY_SHORT[day]}
                                        title={fixed ? 'Dia do primeiro evento' : WEEKDAY_SHORT[day]}
                                        className={`h-9 w-9 rounded-full border text-sm transition ${
                                            active ? 'border-red-600 bg-red-950/60 text-zinc-50' : 'border-white/10 text-zinc-400 hover:bg-white/10'
                                        } disabled:cursor-default`}
                                    >
                                        {initial}
                                    </button>
                                )
                            })}
                        </div>
                    </div>

                    <label className={LABEL_CLASS}>
                        Frequência
                        <Select<number> value={value.interval} options={INTERVALS} onChange={(interval) => onChange({ ...value, interval })} />
                    </label>

                    <div className="space-y-2">
                        <p className="text-xs font-medium text-zinc-400">Termina</p>
                        <label className="flex items-center gap-3 text-sm text-zinc-200">
                            <input type="radio" className="accent-red-600" checked={value.end === 'nunca'} onChange={() => onChange({ ...value, end: 'nunca' })} />
                            Sem data para terminar
                        </label>
                        <label className="flex items-center gap-3 text-sm text-zinc-200">
                            <input type="radio" className="accent-red-600" checked={value.end === 'data'} onChange={() => onChange({ ...value, end: 'data' })} />
                            Em
                            <input
                                type="date"
                                className={`${INPUT_CLASS} w-auto py-1`}
                                value={value.until}
                                min={firstDay}
                                required={value.end === 'data'}
                                onChange={(e) => onChange({ ...value, end: 'data', until: e.target.value })}
                            />
                        </label>
                        <label className="flex items-center gap-3 text-sm text-zinc-200">
                            <input type="radio" className="accent-red-600" checked={value.end === 'vezes'} onChange={() => onChange({ ...value, end: 'vezes' })} />
                            Depois de
                            <input
                                type="number"
                                min={1}
                                max={200}
                                className={`${INPUT_CLASS} w-20 py-1`}
                                value={value.count}
                                onChange={(e) => onChange({ ...value, end: 'vezes', count: Number(e.target.value) })}
                            />
                            vezes
                        </label>
                    </div>
                </div>
            ) : null}
        </fieldset>
    )
}
