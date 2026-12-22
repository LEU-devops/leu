import { useState } from 'react'
import { EYEBROW, INPUT_CLASS, SMALL_BUTTON, SMALL_PRIMARY } from '../../../../components/copas/estilos'
import { dayLabel, MIN_MINUTES, slotsByDay } from '../../../../components/schedule/time'
import { editionLabel } from '../../../../contexts/edition'
import type { EditionSetup } from '../../../../types/competition'
import type { EditionDraft } from './draft'
import type { StepProps } from './EditionSetupPage'

const SMALL_INPUT = `${INPUT_CLASS} h-8 min-h-8 rounded-full px-3 text-[13px] sm:text-[13px]`

function toMinutes(time: string): number {
    const [h, m] = time.split(':').map(Number)
    return h * 60 + m
}

function toTime(minutes: number): string {
    return `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`
}

/** Every start from `from` up to `to` (inclusive), `every` minutes apart. */
function grid(from: string, to: string, every: number): string[] {
    if (!from || !to || every < MIN_MINUTES) return []
    const out: string[] = []
    for (let t = toMinutes(from); t <= toMinutes(to) && out.length < 48; t += every) out.push(toTime(t))
    return out
}

const sortTimes = (times: string[]) => [...new Set(times)].sort()

/** The days and start times offered when scheduling matches and events. Durations come from each modality. */
export default function TimesStep({ draft, update, source }: StepProps & { source: EditionSetup | null }) {
    const [newDay, setNewDay] = useState('')
    const [from, setFrom] = useState('08:00')
    const [to, setTo] = useState('19:30')
    const [every, setEvery] = useState(90)
    const [extra, setExtra] = useState<Record<string, string>>({})

    const days = Object.keys(draft.days).sort()
    const generated = grid(from, to, every)
    const sourceTimes = source ? sortTimes([...slotsByDay(source.time_slots).values()].flat()) : []

    const setDays = (change: (days: EditionDraft['days']) => EditionDraft['days']) => update((current) => ({ ...current, days: change(current.days) }))

    function addDay() {
        if (!newDay || draft.days[newDay]) return
        // A new day starts with the times of the last one: the days of a cup usually look alike.
        const last = days[days.length - 1]
        setDays((current) => ({ ...current, [newDay]: last ? [...current[last]] : generated }))
        setNewDay('')
    }

    function addTime(day: string) {
        const time = extra[day]
        if (!time) return
        setDays((current) => ({ ...current, [day]: sortTimes([...current[day], time]) }))
        setExtra((current) => ({ ...current, [day]: '' }))
    }

    return (
        <div className="space-y-5">
            <div className="space-y-2">
                <h4 className={EYEBROW}>Dias e horários de início</h4>
                <p className="text-[13px] text-leu-gray-700">Aparecem como opções prontas ao agendar e como linhas na tabela de jogos. Também dá para agendar fora deles. A duração de cada jogo ou prova vem da modalidade.</p>

                {/* Fills every day with a regular grid. */}
                <div className="flex flex-wrap items-center gap-1.5 rounded-card-sm bg-leu-gray-100 px-3 py-2 text-[13px]">
                    <span>Grade: das</span>
                    <input type="time" value={from} onChange={(e) => setFrom(e.target.value)} className={`${SMALL_INPUT} w-28`} aria-label="Primeiro horário" />
                    <span>às</span>
                    <input type="time" value={to} onChange={(e) => setTo(e.target.value)} className={`${SMALL_INPUT} w-28`} aria-label="Último horário" />
                    <span>a cada</span>
                    <input type="number" min={MIN_MINUTES} step={5} value={every || ''} onChange={(e) => setEvery(Number(e.target.value))} className={`${SMALL_INPUT} w-20`} aria-label="Intervalo em minutos" />
                    <span>min</span>
                    <button type="button" disabled={days.length === 0 || generated.length === 0} onClick={() => setDays((current) => Object.fromEntries(Object.keys(current).map((day) => [day, generated])))} className={SMALL_BUTTON}>
                        Aplicar a todos os dias
                    </button>
                    {sourceTimes.length > 0 ? (
                        <button type="button" disabled={days.length === 0} onClick={() => setDays((current) => Object.fromEntries(Object.keys(current).map((day) => [day, sourceTimes])))} className={SMALL_BUTTON}
                            title={sourceTimes.join(', ')}>
                            Usar os horários da {editionLabel(source!.edition)}
                        </button>
                    ) : null}
                </div>

                <ul className="divide-y divide-leu-gray-200 border-y border-leu-gray-200">
                    {days.map((day) => (
                        <li key={day} className="flex flex-col gap-1.5 py-2 sm:flex-row sm:items-start">
                            <span className="w-24 shrink-0 pt-1.5 text-[13px] font-bold capitalize">{dayLabel(day)}</span>
                            <div className="flex min-w-0 flex-1 flex-wrap items-center gap-1">
                                {draft.days[day].map((time) => (
                                    <button key={time} type="button" aria-label={`Remover ${time}`} title="Remover"
                                        onClick={() => setDays((current) => ({ ...current, [day]: current[day].filter((t) => t !== time) }))}
                                        className="group inline-flex h-7 cursor-pointer items-center gap-1 rounded-full border border-leu-gray-200 bg-white pr-1.5 pl-2.5 text-[13px] font-semibold tabular-nums hover:border-leu-red">
                                        {time}<span className="text-leu-gray-700 group-hover:text-leu-red" aria-hidden="true">×</span>
                                    </button>
                                ))}
                                <input type="time" value={extra[day] ?? ''} onChange={(e) => setExtra((current) => ({ ...current, [day]: e.target.value }))}
                                    onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addTime(day) } }}
                                    className={`${SMALL_INPUT} h-7 min-h-7 w-26`} aria-label={`Novo horário em ${dayLabel(day)}`} />
                                <button type="button" disabled={!extra[day]} onClick={() => addTime(day)} className={`${SMALL_BUTTON} min-h-7`}>+ horário</button>
                            </div>
                            <button type="button" onClick={() => setDays((current) => Object.fromEntries(Object.entries(current).filter(([d]) => d !== day)))} className={`${SMALL_BUTTON} min-h-7 self-start`}>
                                Tirar dia
                            </button>
                        </li>
                    ))}
                    {days.length === 0 ? <li className="py-3 text-[13px] text-leu-gray-700">Nenhum dia ainda.</li> : null}
                </ul>

                <form className="flex flex-wrap items-center gap-1.5" onSubmit={(e) => { e.preventDefault(); addDay() }}>
                    <input type="date" value={newDay} onChange={(e) => setNewDay(e.target.value)} className={`${SMALL_INPUT} w-40`} aria-label="Novo dia" />
                    <button type="submit" disabled={!newDay || Boolean(draft.days[newDay])} className={SMALL_PRIMARY}>Adicionar dia</button>
                    <span className="text-[12px] text-leu-gray-700">{days.length > 0 ? 'Começa com os horários do último dia.' : 'Começa com a grade acima.'}</span>
                </form>
            </div>
        </div>
    )
}
