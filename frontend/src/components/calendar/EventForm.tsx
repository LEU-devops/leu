import { useState, type FormEvent } from 'react'
import { calendarErrorMessage, createCalendarEvent, ownerRef, updateCalendarEvent } from '../../services/calendar'
import type { CalendarAudience, CalendarEvent, CalendarEventInput, CalendarEventType, CalendarOwnerOption } from '../../types/calendar'
import {
    allowedTypes,
    applicableAudiences,
    AUDIENCE_LABELS,
    formatOf,
    ownerLabel,
    recurrenceInput,
    recurrenceState,
    timingInput,
    timingState,
    TYPE_LABELS,
    weekday,
    type RecurrenceState,
    type TimingFormat,
    type TimingState,
} from '../../utils/calendar'
import Select from '../Select'
import RecurrenceFields from './RecurrenceFields'
import Sheet from './Sheet'
import TimingFields, { INPUT_CLASS, LABEL_CLASS } from './TimingFields'

const PRIMARY_BUTTON =
    'rounded-xl bg-red-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-red-500 disabled:cursor-not-allowed disabled:opacity-50'

const FORMATS: { value: TimingFormat, label: string, hint: string }[] = [
    { value: 'instante', label: 'Horário', hint: 'Ex.: abertura de vendas' },
    { value: 'periodo', label: 'Período', hint: 'Ex.: uma festa' },
    { value: 'dia', label: 'Dia inteiro', hint: 'Ex.: uma copa' },
]

interface Props {
    /** Owners the user can create events for (creation only). */
    owners: CalendarOwnerOption[]
    /** Every organization and team, to invite as partners (creation only). */
    allOwners: CalendarOwnerOption[]
    /** The event being edited (the series, not one occurrence); creates a new one when absent. */
    event?: CalendarEvent
    /** Day the new event starts on by default. */
    initialDay: string
    onSaved: (event: CalendarEvent) => void
    onClose: () => void
}

function ownerKey(owner: Pick<CalendarOwnerOption, 'kind' | 'id'>): string {
    return `${owner.kind}:${owner.id}`
}

export default function EventForm({ owners, allOwners, event, initialDay, onSaved, onClose }: Props) {
    const editing = event !== undefined
    const [owner, setOwner] = useState(() => (owners[0] ? ownerKey(owners[0]) : ''))
    /** Partners to invite, by owner key. */
    const [partners, setPartners] = useState<string[]>([])
    const [title, setTitle] = useState(event?.title ?? '')
    const [type, setType] = useState<CalendarEventType | ''>(event?.type ?? '')
    const [format, setFormat] = useState<TimingFormat>(event ? formatOf(event) : 'periodo')
    const [timing, setTiming] = useState<TimingState>(() => (event
        ? timingState(event)
        : { startDay: initialDay, startTime: '19:00', endDay: initialDay, endTime: '22:00' }))
    const [recurrence, setRecurrence] = useState<RecurrenceState>(() => recurrenceState(event?.recurrence ?? null, weekday(timing.startDay)))
    const [location, setLocation] = useState(event?.location ?? '')
    const [link, setLink] = useState(event?.link_url ?? '')
    const [description, setDescription] = useState(event?.description ?? '')
    const [audiences, setAudiences] = useState<Set<CalendarAudience>>(new Set(event?.audiences ?? ['publico']))
    const [busy, setBusy] = useState(false)
    const [error, setError] = useState<string | null>(null)

    const partnerOptions = partners.flatMap((key) => allOwners.filter((item) => ownerKey(item) === key))
    // Invited partners count already: the audiences and types offered are the ones of every owner.
    const ownersFor = (key: string, partnerList: CalendarOwnerOption[]) => [...owners.filter((item) => ownerKey(item) === key), ...partnerList]
    const eventOwners = editing ? event.owners.filter((item) => item.status !== 'recusado') : ownersFor(owner, partnerOptions)
    const options = applicableAudiences(eventOwners)
    const types = allowedTypes(eventOwners)
    const hasTeam = eventOwners.some((item) => item.kind === 'team')
    const firstWeekday = weekday(timing.startDay)

    /** Keeps the chosen audiences and type only while some owner still allows them. */
    function restrictTo(nextOwners: Pick<CalendarOwnerOption, 'kind' | 'is_leu'>[]) {
        const next = applicableAudiences(nextOwners)
        setAudiences((current) => new Set([...current].filter((audience) => next.includes(audience))))
        if (type && !allowedTypes(nextOwners).includes(type)) setType('')
    }

    function changeOwner(key: string) {
        setOwner(key)
        const remaining = partnerOptions.filter((item) => ownerKey(item) !== key)
        setPartners(remaining.map(ownerKey))
        restrictTo(ownersFor(key, remaining))
    }

    function addPartner(key: string) {
        setPartners((current) => [...current, key])
    }

    function removePartner(key: string) {
        const remaining = partnerOptions.filter((item) => ownerKey(item) !== key)
        setPartners(remaining.map(ownerKey))
        restrictTo(ownersFor(owner, remaining))
    }

    function toggleAudience(audience: CalendarAudience) {
        setAudiences((current) => {
            const next = new Set(current)
            if (next.has(audience)) next.delete(audience)
            else next.add(audience)
            return next
        })
    }

    function buildInput(): CalendarEventInput {
        const selected = owners.find((item) => ownerKey(item) === owner)
        return {
            title: title.trim(),
            description: description.trim() || null,
            type: type as CalendarEventType,
            ...timingInput(format, timing),
            location: location.trim() || null,
            link_url: link.trim() || null,
            audiences: options.filter((audience) => audiences.has(audience)),
            recurrence: recurrenceInput(recurrence, firstWeekday),
            ...(editing
                ? { status: event.status }
                : {
                    owner: selected ? ownerRef(selected) : { organization_id: 0 },
                    partners: partnerOptions.map(ownerRef),
                }),
        }
    }

    async function submit(formEvent: FormEvent) {
        formEvent.preventDefault()
        if (!type) {
            setError('Escolha o tipo do evento.')
            return
        }
        setBusy(true)
        setError(null)
        try {
            const input = buildInput()
            onSaved(editing ? await updateCalendarEvent(event.id, input) : await createCalendarEvent(input))
        } catch (caught) {
            setError(calendarErrorMessage(caught))
        } finally {
            setBusy(false)
        }
    }

    const footer = (
        <>
            <button type="button" onClick={onClose} disabled={busy} className="rounded-xl border border-white/10 px-4 py-2 text-sm text-zinc-300 transition hover:bg-white/5 disabled:opacity-50">
                Cancelar
            </button>
            <button type="submit" form="calendar-event-form" disabled={busy || !title.trim()} className={PRIMARY_BUTTON}>
                {busy ? 'Salvando...' : editing ? 'Salvar' : 'Criar evento'}
            </button>
        </>
    )

    return (
        <Sheet title={editing ? 'Editar evento' : 'Novo evento'} onClose={() => !busy && onClose()} footer={footer}>
            <form id="calendar-event-form" onSubmit={submit} className="space-y-4">
                {editing ? null : (
                    <label className={LABEL_CLASS}>
                        Entidade ou time
                        <Select
                            value={owner}
                            onChange={changeOwner}
                            options={owners.map((item) => ({
                                value: ownerKey(item),
                                label: item.kind === 'team' ? `${item.name} (${item.organization.name})` : item.name,
                            }))}
                        />
                    </label>
                )}

                {editing ? null : (
                    <div className="space-y-2">
                        <p className="text-xs font-medium text-zinc-400">Parceiros (opcional)</p>
                        {partnerOptions.length > 0 ? (
                            <div className="flex flex-wrap gap-1.5">
                                {partnerOptions.map((item) => (
                                    <span key={ownerKey(item)} className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-white/5 py-0.5 pl-3 pr-1 text-xs text-zinc-200">
                                        {ownerLabel(item)}
                                        <button
                                            type="button"
                                            aria-label={`Tirar ${ownerLabel(item)}`}
                                            onClick={() => removePartner(ownerKey(item))}
                                            className="rounded-full px-1.5 text-zinc-400 transition hover:bg-white/10 hover:text-zinc-100"
                                        >
                                            ×
                                        </button>
                                    </span>
                                ))}
                            </div>
                        ) : null}
                        <Select<string>
                            value=""
                            placeholder="Convidar entidade ou time"
                            options={allOwners
                                .filter((item) => ownerKey(item) !== owner && !partners.includes(ownerKey(item)))
                                .map((item) => ({ value: ownerKey(item), label: ownerLabel(item) }))}
                            onChange={addPartner}
                        />
                        <p className="text-xs text-zinc-500">O evento passa a ser de cada parceiro quando ele aceitar o convite.</p>
                    </div>
                )}

                <label className={LABEL_CLASS}>
                    Título
                    <input className={INPUT_CLASS} value={title} maxLength={120} required onChange={(e) => setTitle(e.target.value)} placeholder="Ex.: Calourada" />
                </label>

                <label className={LABEL_CLASS}>
                    Tipo
                    <Select<CalendarEventType>
                        value={type}
                        onChange={setType}
                        placeholder="Escolha o tipo"
                        options={types.map((value) => ({ value, label: TYPE_LABELS[value] }))}
                    />
                </label>

                <fieldset className="space-y-2">
                    <legend className="mb-1 text-xs font-medium text-zinc-400">{event?.recurrence ? 'Formato e primeira ocorrência' : 'Formato'}</legend>
                    <div className="grid grid-cols-3 gap-2">
                        {FORMATS.map((item) => (
                            <button
                                key={item.value}
                                type="button"
                                onClick={() => setFormat(item.value)}
                                aria-pressed={format === item.value}
                                className={`rounded-xl border px-2 py-2 text-center text-sm transition ${
                                    format === item.value ? 'border-red-600 bg-red-950/40 text-zinc-50' : 'border-white/10 text-zinc-300 hover:bg-white/5'
                                }`}
                            >
                                {item.label}
                                <span className="block text-[10px] text-zinc-500">{item.hint}</span>
                            </button>
                        ))}
                    </div>

                    <TimingFields format={format} value={timing} onChange={setTiming} />
                </fieldset>

                <RecurrenceFields value={recurrence} firstWeekday={firstWeekday} firstDay={timing.startDay} onChange={setRecurrence} />
                {editing && event.recurrence ? (
                    <p className="text-xs text-amber-300/90">
                        Mudar a data, o horário ou a repetição desfaz as alterações feitas em ocorrências específicas.
                    </p>
                ) : null}

                <label className={LABEL_CLASS}>
                    Local (opcional)
                    <input className={INPUT_CLASS} value={location} maxLength={200} onChange={(e) => setLocation(e.target.value)} />
                </label>

                <label className={LABEL_CLASS}>
                    Link (opcional)
                    <input type="url" className={INPUT_CLASS} value={link} placeholder="https://" onChange={(e) => setLink(e.target.value)} />
                </label>

                <label className={LABEL_CLASS}>
                    Descrição (opcional)
                    <textarea className={`${INPUT_CLASS} min-h-24`} value={description} maxLength={4000} onChange={(e) => setDescription(e.target.value)} />
                </label>

                <fieldset className="space-y-2">
                    <legend className="text-xs font-medium text-zinc-400">Quem vê</legend>
                    <p className="text-xs text-zinc-500">
                        A diretoria{hasTeam ? ', os DMs' : ''} e a presidência da LEU sempre veem. Marque quem mais pode ver.
                    </p>
                    <div className="space-y-1">
                        {options.map((audience) => (
                            <label key={audience} className="flex cursor-pointer items-start gap-3 rounded-xl px-2 py-1.5 transition hover:bg-white/5">
                                <input
                                    type="checkbox"
                                    className="mt-1 accent-red-600"
                                    checked={audiences.has(audience)}
                                    onChange={() => toggleAudience(audience)}
                                />
                                <span>
                                    <span className="block text-sm text-zinc-100">{AUDIENCE_LABELS[audience].label}</span>
                                    <span className="block text-xs text-zinc-500">{AUDIENCE_LABELS[audience].hint}</span>
                                </span>
                            </label>
                        ))}
                    </div>
                </fieldset>

                {error ? <p className="rounded-xl border border-red-900/60 bg-red-950/40 px-3 py-2 text-sm text-red-200">{error}</p> : null}
            </form>
        </Sheet>
    )
}
