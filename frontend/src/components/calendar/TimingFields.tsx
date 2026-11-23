import { addDays, type TimingFormat, type TimingState } from '../../utils/calendar'

export const INPUT_CLASS =
    'w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-zinc-50 outline-none transition placeholder:text-zinc-600 focus:border-red-600 disabled:opacity-50 [color-scheme:dark]'
export const LABEL_CLASS = 'flex flex-col gap-1 text-xs font-medium text-zinc-400'

interface Props {
    format: TimingFormat
    value: TimingState
    onChange: (value: TimingState) => void
}

/** Date and time inputs of an event in the given format. */
export default function TimingFields({ format, value, onChange }: Props) {
    function changeStartDay(startDay: string) {
        onChange({ ...value, startDay, endDay: value.endDay < startDay ? startDay : value.endDay })
    }

    /** A party from 23:00 to 05:00 ends on the next day. */
    function changeEndTime(endTime: string) {
        const overnight = value.endDay === value.startDay && endTime <= value.startTime
        onChange({ ...value, endTime, endDay: overnight ? addDays(value.startDay, 1) : value.endDay })
    }

    return (
        <>
            <div className="grid grid-cols-2 gap-2">
                <label className={LABEL_CLASS}>
                    {format === 'instante' ? 'Dia' : 'Início'}
                    <input type="date" className={INPUT_CLASS} value={value.startDay} required onChange={(e) => changeStartDay(e.target.value)} />
                </label>
                {format === 'dia' ? (
                    <label className={LABEL_CLASS}>
                        Último dia
                        <input type="date" className={INPUT_CLASS} value={value.endDay} min={value.startDay} required onChange={(e) => onChange({ ...value, endDay: e.target.value })} />
                    </label>
                ) : (
                    <label className={LABEL_CLASS}>
                        Horário{format === 'periodo' ? ' de início' : ''}
                        <input type="time" className={INPUT_CLASS} value={value.startTime} required onChange={(e) => onChange({ ...value, startTime: e.target.value })} />
                    </label>
                )}
            </div>

            {format === 'periodo' ? (
                <div className="grid grid-cols-2 gap-2">
                    <label className={LABEL_CLASS}>
                        Fim
                        <input type="date" className={INPUT_CLASS} value={value.endDay} min={value.startDay} required onChange={(e) => onChange({ ...value, endDay: e.target.value })} />
                    </label>
                    <label className={LABEL_CLASS}>
                        Horário de fim
                        <input type="time" className={INPUT_CLASS} value={value.endTime} required onChange={(e) => changeEndTime(e.target.value)} />
                    </label>
                </div>
            ) : null}
        </>
    )
}
