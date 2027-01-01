import { useState, type ReactNode } from 'react'
import { cx } from '../../lib/cx'
import { venuesFor, type Venue } from '../../types/competition'
import { INPUT_CLASS } from '../copas/estilos'
import Select from '../Select'
import { dayLabel, DURATION_PRESETS, formatMinutes, MAX_MINUTES, MIN_MINUTES, slotsByDay, type ScheduleValue } from './time'

/** A ready-made start besides the default times, e.g. right after the previous event. */
export interface StartSuggestion {
    label: string
    date: string
    time: string
}

interface Props {
    value: ScheduleValue
    onChange: (value: ScheduleValue) => void
    /** The edition's default start times (ISO). */
    slots: string[]
    /** The modality's default duration. */
    defaultMinutes: number
    /** Every venue; only the ones of `sportId` (and the one already picked) are offered. */
    venues: Venue[]
    sportId: number
    suggestions?: StartSuggestion[]
}

const ROW = 'grid grid-cols-[4.25rem_1fr] items-start gap-2'
const ROW_LABEL = 'pt-1.5 text-xs font-bold text-leu-gray-700'

export function Chip({ active, onClick, children, title }: { active: boolean; onClick: () => void; children: ReactNode; title?: string }) {
    return (
        <button
            type="button"
            aria-pressed={active}
            title={title}
            onClick={onClick}
            className={cx(
                'inline-flex h-8 shrink-0 cursor-pointer items-center rounded-full border border-leu-gray-200 bg-white px-2.5 text-[13px] font-semibold whitespace-nowrap text-leu-black tabular-nums transition-colors hover:border-leu-black',
                active && 'border-leu-black bg-leu-black text-white hover:border-leu-black',
            )}
        >
            {children}
        </button>
    )
}

const SMALL_INPUT = `${INPUT_CLASS} min-h-8 h-8 rounded-full px-3 text-[13px] sm:text-[13px]`

/**
 * Picks a start, a duration and a venue. The edition's default days, times and duration come as
 * one-click chips; "Outro" opens a free input for anything else.
 */
export default function ScheduleFields({ value, onChange, slots, defaultMinutes, venues, sportId, suggestions = [] }: Props) {
    const days = slotsByDay(slots)
    const times = days.get(value.date) ?? []
    // Free inputs open when the current value is not one of the chips.
    const [freeDay, setFreeDay] = useState(value.date !== '' && !days.has(value.date))
    const [freeTime, setFreeTime] = useState(value.time !== '' && !times.includes(value.time) && !suggestions.some((s) => s.date === value.date && s.time === value.time))
    const presets = [...new Set([defaultMinutes, ...DURATION_PRESETS])].sort((a, b) => a - b)
    const [freeMinutes, setFreeMinutes] = useState(value.minutes !== null && !presets.includes(value.minutes))

    const set = (changes: Partial<ScheduleValue>) => onChange({ ...value, ...changes })
    const offered = venuesFor(venues, sportId, value.venueId).sort((a, b) => a.display_name.localeCompare(b.display_name, 'pt-BR'))

    function pickDay(date: string) {
        setFreeDay(false)
        const dayTimes = days.get(date) ?? []
        // Keeps the time when the new day also has it.
        const keep = dayTimes.includes(value.time)
        setFreeTime(false)
        set({ date, time: keep ? value.time : '' })
    }

    function pickTime(time: string, date = value.date) {
        setFreeTime(false)
        set({ date, time })
    }

    const isSuggested = (s: StartSuggestion) => s.date === value.date && s.time === value.time && !freeTime

    return (
        <div className="space-y-2">
            {/* Day */}
            <div className={ROW}>
                <span className={ROW_LABEL}>Dia</span>
                <div className="flex flex-wrap items-center gap-1.5">
                    <Chip active={value.date === '' && !freeDay} onClick={() => { setFreeDay(false); setFreeTime(false); set({ date: '', time: '' }) }}>Sem data</Chip>
                    {[...days.keys()].map((date) => (
                        <Chip key={date} active={value.date === date && !freeDay} onClick={() => pickDay(date)}>{dayLabel(date)}</Chip>
                    ))}
                    {freeDay ? (
                        <input type="date" autoFocus className={`${SMALL_INPUT} w-40`} value={value.date} aria-label="Outro dia" onChange={(e) => set({ date: e.target.value })} />
                    ) : (
                        <Chip active={false} onClick={() => setFreeDay(true)}>Outro…</Chip>
                    )}
                </div>
            </div>

            {/* Start */}
            {value.date ? (
                <div className={ROW}>
                    <span className={ROW_LABEL}>Início</span>
                    <div className="flex flex-wrap items-center gap-1.5">
                        {suggestions.map((s) => (
                            <Chip key={s.label} active={isSuggested(s)} onClick={() => pickTime(s.time, s.date)} title={`${dayLabel(s.date)} ${s.time}`}>{s.label}</Chip>
                        ))}
                        {freeDay ? null : times.map((time) => (
                            <Chip key={time} active={value.time === time && !freeTime} onClick={() => pickTime(time)}>{time}</Chip>
                        ))}
                        {freeTime || freeDay ? (
                            <input type="time" autoFocus={!freeDay} className={`${SMALL_INPUT} w-28`} value={value.time} aria-label="Outro horário" onChange={(e) => set({ time: e.target.value })} />
                        ) : (
                            <Chip active={false} onClick={() => setFreeTime(true)}>Outro…</Chip>
                        )}
                    </div>
                </div>
            ) : null}

            {/* Duration */}
            <div className={ROW}>
                <span className={ROW_LABEL}>Duração</span>
                <div className="flex flex-wrap items-center gap-1.5">
                    {presets.map((minutes) => {
                        const isDefault = minutes === defaultMinutes
                        const active = !freeMinutes && (isDefault ? value.minutes === null || value.minutes === minutes : value.minutes === minutes)
                        return (
                            <Chip key={minutes} active={active} onClick={() => { setFreeMinutes(false); set({ minutes: isDefault ? null : minutes }) }} title={isDefault ? 'Duração padrão da modalidade' : undefined}>
                                {formatMinutes(minutes)}{isDefault ? <span className="ml-1 text-[11px] font-normal opacity-75">padrão</span> : null}
                            </Chip>
                        )
                    })}
                    {freeMinutes ? (
                        <span className="inline-flex items-center gap-1 text-[13px] text-leu-gray-700">
                            <input
                                type="number"
                                autoFocus
                                min={MIN_MINUTES}
                                max={MAX_MINUTES}
                                step={5}
                                className={`${SMALL_INPUT} w-20`}
                                value={value.minutes ?? ''}
                                aria-label="Duração em minutos"
                                onChange={(e) => set({ minutes: e.target.value === '' ? null : Number(e.target.value) })}
                            />
                            min
                        </span>
                    ) : (
                        <Chip active={false} onClick={() => setFreeMinutes(true)}>Outra…</Chip>
                    )}
                </div>
            </div>

            {/* Venue */}
            <div className={ROW}>
                <span className={ROW_LABEL}>Local</span>
                <Select
                    value={value.venueId ?? 'none'}
                    options={[{ value: 'none' as const, label: 'Sem local' }, ...offered.map((v) => ({ value: v.id, label: v.display_name }))]}
                    onChange={(id) => set({ venueId: id === 'none' ? null : id })}
                    className="min-h-8 rounded-full py-0.5 text-[13px]"
                />
                {offered.length === 0 ? <p className="col-start-2 text-xs text-leu-gray-700">Nenhum local está ligado a este esporte. Ligue locais em Gerenciar → Locais.</p> : null}
            </div>
        </div>
    )
}
