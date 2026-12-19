import type { Product, SalesEventOption } from '../../types/products'
import { salesEventLabel, salesMomentLabel, type SalesDraft, type SalesMode } from '../../utils/products'
import { INPUT_CLASS, LABEL_CLASS } from '../calendar/TimingFields'

interface Props {
    value: SalesDraft
    onChange: (value: SalesDraft) => void
    /** The saved window, when editing a product that has one. */
    current: Product['sales'] | null
    /** The owner's "vendas" events (null while loading). */
    events: SalesEventOption[] | null
}

const MODES: { mode: SalesMode, label: string, hint: string }[] = [
    { mode: 'manter', label: 'Manter a janela atual', hint: '' },
    { mode: 'nenhuma', label: 'Sem janela', hint: 'Fica à venda enquanto estiver na vitrine.' },
    { mode: 'criar', label: 'Criar no calendário', hint: 'Cria a abertura (e o fechamento) das vendas no calendário, visíveis para todos.' },
    { mode: 'eventos', label: 'Usar eventos do calendário', hint: 'Por exemplo, as vendas de uma festa, criadas pelo calendário.' },
]

/**
 * The optional sales window. It lives in the calendar: the showcase shows "abre em", "aberta
 * até" and "encerrada" from the dates of those events, so they are edited in one place.
 */
export default function SalesWindowFields({ value, onChange, current, events }: Props) {
    const hasWindow = current !== null && (current.opens_at !== null || current.closes_at !== null)
    const set = (changes: Partial<SalesDraft>) => onChange({ ...value, ...changes })
    const modes = MODES.filter((option) => option.mode !== 'manter' || hasWindow)

    const currentSummary = hasWindow
        ? [
            current.opens_at ? `abre ${salesMomentLabel(current.opens_at)}` : null,
            current.closes_at ? `fecha ${salesMomentLabel(current.closes_at)}` : null,
        ].filter(Boolean).join(' · ')
        : ''

    return (
        <div className="space-y-3">
            <div className="space-y-2">
                {modes.map((option) => (
                    <label
                        key={option.mode}
                        className={`flex cursor-pointer gap-3 rounded-2xl border px-3 py-2.5 transition ${
                            value.mode === option.mode ? 'border-red-500/60 bg-red-950/30' : 'border-white/10 hover:bg-white/5'
                        }`}
                    >
                        <input
                            type="radio"
                            name="sales-mode"
                            checked={value.mode === option.mode}
                            onChange={() => set({ mode: option.mode })}
                            className="mt-1 accent-red-600"
                        />
                        <span className="min-w-0">
                            <span className="block text-sm text-zinc-100">{option.label}</span>
                            <span className="block text-xs text-zinc-500">
                                {option.mode === 'manter' ? currentSummary.charAt(0).toUpperCase() + currentSummary.slice(1) : option.hint}
                            </span>
                        </span>
                    </label>
                ))}
            </div>

            {value.mode === 'criar' ? (
                <div className="space-y-3 rounded-2xl border border-white/10 bg-white/[0.02] p-3">
                    <fieldset className="grid grid-cols-2 gap-2">
                        <legend className="mb-1 text-xs font-medium text-zinc-400">Abertura</legend>
                        <input type="date" value={value.opensDay} onChange={(event) => set({ opensDay: event.target.value })} required aria-label="Dia da abertura" className={INPUT_CLASS} />
                        <input type="time" value={value.opensTime} onChange={(event) => set({ opensTime: event.target.value })} required aria-label="Horário da abertura" className={INPUT_CLASS} />
                    </fieldset>
                    <label className="flex items-center gap-2 text-sm text-zinc-300">
                        <input type="checkbox" checked={value.closes} onChange={(event) => set({ closes: event.target.checked })} className="accent-red-600" />
                        Fechamento das vendas
                    </label>
                    {value.closes ? (
                        <fieldset className="grid grid-cols-2 gap-2">
                            <input type="date" value={value.closesDay} min={value.opensDay} onChange={(event) => set({ closesDay: event.target.value })} required aria-label="Dia do fechamento" className={INPUT_CLASS} />
                            <input type="time" value={value.closesTime} onChange={(event) => set({ closesTime: event.target.value })} required aria-label="Horário do fechamento" className={INPUT_CLASS} />
                        </fieldset>
                    ) : null}
                    {hasWindow ? (
                        <p className="text-xs text-zinc-500">Os eventos da janela atual continuam no calendário. Se não forem mais usados, exclua-os por lá.</p>
                    ) : null}
                </div>
            ) : null}

            {value.mode === 'eventos' ? (
                <div className="space-y-3 rounded-2xl border border-white/10 bg-white/[0.02] p-3">
                    {events === null ? <p className="text-sm text-zinc-500">Carregando eventos...</p> : null}
                    {events !== null && events.length === 0 ? (
                        <p className="text-sm text-zinc-500">
                            Não há eventos de vendas desta entidade no calendário. Crie a janela aqui ou pelo calendário (“+ Abertura e fechamento de vendas” num evento).
                        </p>
                    ) : null}
                    {events !== null && events.length > 0 ? (
                        <>
                            <label className={LABEL_CLASS}>
                                Abertura
                                <select value={value.opensEventId} onChange={(event) => set({ opensEventId: event.target.value })} className={INPUT_CLASS}>
                                    <option value="">Nenhuma</option>
                                    {events.map((event) => <option key={event.id} value={event.id}>{salesEventLabel(event)}</option>)}
                                </select>
                            </label>
                            <label className={LABEL_CLASS}>
                                Fechamento
                                <select value={value.closesEventId} onChange={(event) => set({ closesEventId: event.target.value })} className={INPUT_CLASS}>
                                    <option value="">Nenhum</option>
                                    {events.map((event) => <option key={event.id} value={event.id}>{salesEventLabel(event)}</option>)}
                                </select>
                            </label>
                        </>
                    ) : null}
                </div>
            ) : null}
        </div>
    )
}
