import { useCallback, useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import AgendaView from '../../components/calendar/AgendaView'
import CalendarFilters, { type FilterValue } from '../../components/calendar/CalendarFilters'
import EventDetail from '../../components/calendar/EventDetail'
import EventForm from '../../components/calendar/EventForm'
import FeedSheet from '../../components/calendar/FeedSheet'
import InvitationsSheet from '../../components/calendar/InvitationsSheet'
import OccurrenceForm from '../../components/calendar/OccurrenceForm'
import SalesForm from '../../components/calendar/SalesForm'
import MonthView from '../../components/calendar/MonthView'
import Loading from '../../components/Loading'
import { getLoggedUser } from '../../services/auth'
import { getCalendarEvent, getCalendarEvents, getCalendarOwners, getInvitations } from '../../services/calendar'
import { getOrganizations } from '../../services/competition'
import { getSportsTeams } from '../../services/sports'
import type { CalendarEvent, CalendarEventType, CalendarFilters as Query, CalendarInvitation, CalendarOwnerOption } from '../../types/calendar'
import { CALENDAR_EVENT_TYPES } from '../../types/calendar'
import type { OrganizationSummary, SportsTeam } from '../../types/sports'
import { addMonths, eventKey, lastDayOfMonth, monthGrid, monthLabel, monthOf, todayKey } from '../../utils/calendar'

type View = 'agenda' | 'mes'

function ids(raw: string | null): number[] {
    return (raw ?? '').split(',').map(Number).filter((id) => Number.isInteger(id) && id > 0)
}

function types(raw: string | null): CalendarEventType[] {
    return (raw ?? '').split(',').filter((type): type is CalendarEventType => CALENDAR_EVENT_TYPES.includes(type as CalendarEventType))
}

/**
 * Teams narrow their organization: choosing "AAAFEE" and its "Vôlei Masculino" shows the volleyball
 * events only. The API joins organizations and teams with OR, so an organization with a chosen
 * team is sent as that team alone.
 */
function apiOwners(filters: FilterValue, teams: SportsTeam[]): Pick<Query, 'organizationIds' | 'teamIds'> {
    const teamOrganizations = new Set(filters.teamIds.map((id) => teams.find((team) => team.id === id)?.organization.id))
    return {
        organizationIds: filters.organizationIds.filter((id) => !teamOrganizations.has(id)),
        teamIds: filters.teamIds,
    }
}

const TAB = 'rounded-xl px-3 py-1.5 text-sm transition'

export default function CalendarPage() {
    const loggedIn = getLoggedUser() !== null
    const [params, setParams] = useSearchParams()

    const view: View = params.get('visao') === 'mes' ? 'mes' : 'agenda'
    const scope: Query['scope'] = params.get('escopo') === 'todos' ? 'all' : 'mine'
    const month = /^\d{4}-\d{2}$/.test(params.get('mes') ?? '') ? params.get('mes')! : monthOf(todayKey())
    const selectedDay = params.get('dia')
    const openedId = Number(params.get('evento')) || null
    /** Occurrence of a series (`?ocorrencia=YYYY-MM-DD`). */
    const openedOccurrence = params.get('ocorrencia')
    const openedKey = openedId ? eventKey({ id: openedId, occurrence_date: openedOccurrence }) : null
    const filterParams = { organizations: params.get('entidades'), teams: params.get('times'), types: params.get('tipos') }
    const filters: FilterValue = useMemo(() => ({
        organizationIds: ids(filterParams.organizations),
        teamIds: ids(filterParams.teams),
        types: types(filterParams.types),
    }), [filterParams.organizations, filterParams.teams, filterParams.types])

    const updateParams = useCallback((changes: Record<string, string | null>) => {
        setParams((current) => {
            const next = new URLSearchParams(current)
            for (const [key, value] of Object.entries(changes)) {
                if (value === null || value === '') next.delete(key)
                else next.set(key, value)
            }
            return next
        }, { replace: true })
    }, [setParams])

    // --- Reference data: filters, the owners the user can create events for, and every owner (partners) ---
    const [organizations, setOrganizations] = useState<OrganizationSummary[]>([])
    const [teams, setTeams] = useState<SportsTeam[]>([])
    const [owners, setOwners] = useState<CalendarOwnerOption[]>([])
    const [allOwners, setAllOwners] = useState<CalendarOwnerOption[]>([])

    useEffect(() => {
        let cancelled = false
        getOrganizations()
            .then((data) => !cancelled && setOrganizations(data))
            .catch(() => undefined)
        getSportsTeams()
            .then((data) => !cancelled && setTeams(data))
            .catch(() => undefined)
        getCalendarOwners()
            .then((data) => !cancelled && setOwners(data))
            .catch(() => undefined)
        getCalendarOwners(true)
            .then((data) => !cancelled && setAllOwners(data))
            .catch(() => undefined)
        return () => {
            cancelled = true
        }
    }, [])

    // --- Events of the visible range ---
    const days = useMemo(() => (view === 'mes' ? monthGrid(month) : null), [view, month])
    const [reload, setReload] = useState(0)
    const query: Query = useMemo(() => ({
        from: days ? days[0] : `${month}-01`,
        to: days ? days[days.length - 1] : lastDayOfMonth(month),
        scope,
        types: filters.types,
        ...apiOwners(filters, teams),
    }), [days, month, scope, filters, teams])
    const queryKey = `${JSON.stringify(query)}#${reload}`
    const [result, setResult] = useState<{ key: string, events: CalendarEvent[], error: string | null } | null>(null)

    useEffect(() => {
        let cancelled = false
        getCalendarEvents(query)
            .then((events) => !cancelled && setResult({ key: queryKey, events, error: null }))
            .catch(() => !cancelled && setResult({ key: queryKey, events: [], error: 'Não foi possível carregar o calendário.' }))
        return () => {
            cancelled = true
        }
    }, [query, queryKey])

    const loading = result?.key !== queryKey
    const events = useMemo(() => result?.events ?? [], [result])

    // --- Event in the detail sheet (?evento=id&ocorrencia=day), also when it is outside the visible range ---
    /** The latest copy fetched or returned by an action; it wins over the (maybe older) list. */
    const [fetched, setFetched] = useState<CalendarEvent | null>(null)
    const listed = openedKey ? events.find((event) => eventKey(event) === openedKey) ?? null : null
    const opened = (fetched && eventKey(fetched) === openedKey ? fetched : null) ?? listed

    // The list has no connected events: fetch the detail (meanwhile the list's copy is shown).
    useEffect(() => {
        if (!openedId) return
        let cancelled = false
        getCalendarEvent(openedId, openedOccurrence)
            .then((event) => !cancelled && setFetched(event))
            .catch(() => !cancelled && updateParams({ evento: null, ocorrencia: null }))
        return () => {
            cancelled = true
        }
    }, [openedId, openedOccurrence, updateParams])

    // --- Partnership invitations to what the user manages ---
    const [invitations, setInvitations] = useState<CalendarInvitation[]>([])
    const [invitationsOpen, setInvitationsOpen] = useState(false)

    useEffect(() => {
        let cancelled = false
        getInvitations()
            .then((data) => !cancelled && setInvitations(data))
            .catch(() => undefined)
        return () => {
            cancelled = true
        }
    }, [reload])

    // --- Forms ---
    const [form, setForm] = useState<{ event?: CalendarEvent } | null>(null)
    const [occurrenceForm, setOccurrenceForm] = useState<CalendarEvent | null>(null)
    const [salesFor, setSalesFor] = useState<CalendarEvent | null>(null)
    const [feedOpen, setFeedOpen] = useState(false)

    const showEvent = useCallback((event: CalendarEvent) => updateParams({ evento: String(event.id), ocorrencia: event.occurrence_date }), [updateParams])
    const closeEvent = useCallback(() => updateParams({ evento: null, ocorrencia: null }), [updateParams])

    /** Any change may touch several occurrences of a series: show `event` and reload the list. */
    function onChanged(event: CalendarEvent | null) {
        setFetched(event)
        setReload((count) => count + 1)
        if (event) showEvent(event)
        else closeEvent()
    }

    function onSaved(event: CalendarEvent) {
        setForm(null)
        setOccurrenceForm(null)
        setSalesFor(null)
        onChanged(event)
    }

    const today = todayKey()
    const agendaDays = useMemo(() => {
        const list: string[] = []
        for (const day of monthGrid(month)) if (monthOf(day) === month) list.push(day)
        return list
    }, [month])

    return (
        <main className="flex-1 space-y-4 p-4 md:p-8">
            <div className="flex flex-wrap items-end justify-between gap-3">
                <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.25em] text-zinc-500">LEU, atléticas e times</p>
                    <h1 className="text-2xl font-semibold tracking-tight text-zinc-50">Calendário</h1>
                </div>
                <div className="flex flex-wrap gap-2">
                    {loggedIn ? (
                        <button
                            type="button"
                            onClick={() => setFeedOpen(true)}
                            className="rounded-xl border border-white/10 px-3 py-2 text-sm text-zinc-200 transition hover:bg-white/10"
                        >
                            Assinar
                        </button>
                    ) : null}
                    {owners.length > 0 ? (
                        <button
                            type="button"
                            onClick={() => setForm({})}
                            className="rounded-xl bg-red-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-red-500"
                        >
                            + Novo evento
                        </button>
                    ) : null}
                </div>
            </div>

            {invitations.length > 0 ? (
                <button
                    type="button"
                    onClick={() => setInvitationsOpen(true)}
                    className="flex w-full items-center justify-between gap-2 rounded-2xl border border-amber-700/50 bg-amber-950/30 px-4 py-3 text-left text-sm text-amber-100 transition hover:bg-amber-950/50"
                >
                    <span>
                        {invitations.length === 1 ? 'Você tem 1 convite de parceria' : `Você tem ${invitations.length} convites de parceria`}
                    </span>
                    <span aria-hidden="true">›</span>
                </button>
            ) : null}

            <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex rounded-2xl border border-white/10 bg-white/[0.03] p-1">
                    <button
                        type="button"
                        className={`${TAB} ${scope === 'mine' ? 'bg-red-950/60 text-zinc-50' : 'text-zinc-400 hover:bg-white/5'}`}
                        onClick={() => updateParams({ escopo: null })}
                        title={loggedIn ? 'LEU, sua atlética, seus times e seus favoritos' : 'Eventos da LEU'}
                    >
                        Meu calendário
                    </button>
                    <button
                        type="button"
                        className={`${TAB} ${scope === 'all' ? 'bg-red-950/60 text-zinc-50' : 'text-zinc-400 hover:bg-white/5'}`}
                        onClick={() => updateParams({ escopo: 'todos' })}
                    >
                        Todos
                    </button>
                </div>
                <div className="flex rounded-2xl border border-white/10 bg-white/[0.03] p-1">
                    <button type="button" className={`${TAB} ${view === 'agenda' ? 'bg-white/10 text-zinc-50' : 'text-zinc-400 hover:bg-white/5'}`} onClick={() => updateParams({ visao: null })}>
                        Agenda
                    </button>
                    <button type="button" className={`${TAB} ${view === 'mes' ? 'bg-white/10 text-zinc-50' : 'text-zinc-400 hover:bg-white/5'}`} onClick={() => updateParams({ visao: 'mes' })}>
                        Mês
                    </button>
                </div>
            </div>

            <CalendarFilters
                organizations={organizations}
                teams={teams}
                value={filters}
                onChange={(value) => updateParams({
                    entidades: value.organizationIds.join(','),
                    times: value.teamIds.join(','),
                    tipos: value.types.join(','),
                })}
            />

            <div className="flex items-center justify-between gap-2">
                <button type="button" aria-label="Mês anterior" onClick={() => updateParams({ mes: addMonths(month, -1), dia: null })} className="rounded-xl px-3 py-1.5 text-lg text-zinc-300 transition hover:bg-white/10">
                    ‹
                </button>
                <div className="flex items-center gap-2">
                    <h2 className="text-base font-semibold text-zinc-100">{monthLabel(month)}</h2>
                    {month !== monthOf(today) ? (
                        <button type="button" onClick={() => updateParams({ mes: null, dia: null })} className="rounded-full border border-white/10 px-2.5 py-0.5 text-xs text-zinc-300 transition hover:bg-white/10">
                            Hoje
                        </button>
                    ) : null}
                </div>
                <button type="button" aria-label="Próximo mês" onClick={() => updateParams({ mes: addMonths(month, 1), dia: null })} className="rounded-xl px-3 py-1.5 text-lg text-zinc-300 transition hover:bg-white/10">
                    ›
                </button>
            </div>

            {result?.error && !loading ? (
                <p className="rounded-2xl border border-red-900/60 bg-red-950/40 px-4 py-3 text-sm text-red-200">{result.error}</p>
            ) : null}

            {loading && !result ? <Loading /> : (
                <div className={loading ? 'opacity-60 transition' : 'transition'}>
                    {view === 'mes' ? (
                        <MonthView
                            month={month}
                            events={events}
                            selectedDay={selectedDay ?? (month === monthOf(today) ? today : null)}
                            onSelectDay={(day) => updateParams({ dia: day })}
                            onOpen={showEvent}
                        />
                    ) : (
                        <AgendaView events={events} days={agendaDays} onOpen={showEvent} />
                    )}
                </div>
            )}

            {opened ? (
                <EventDetail
                    event={opened}
                    onClose={closeEvent}
                    onChanged={onChanged}
                    onEdit={(event) => {
                        closeEvent()
                        setForm({ event })
                    }}
                    onEditOccurrence={(occurrence) => {
                        closeEvent()
                        setOccurrenceForm(occurrence)
                    }}
                    onOpen={showEvent}
                    allOwners={allOwners}
                    onCreateSales={(event) => {
                        closeEvent()
                        setSalesFor(event)
                    }}
                />
            ) : null}

            {form ? (
                <EventForm
                    owners={owners}
                    allOwners={allOwners}
                    event={form.event}
                    initialDay={selectedDay ?? (month === monthOf(today) ? today : `${month}-01`)}
                    onSaved={onSaved}
                    onClose={() => setForm(null)}
                />
            ) : null}

            {salesFor ? (
                <SalesForm event={salesFor} onSaved={onSaved} onClose={() => setSalesFor(null)} />
            ) : null}

            {feedOpen ? <FeedSheet onClose={() => setFeedOpen(false)} /> : null}

            {invitationsOpen ? (
                <InvitationsSheet
                    invitations={invitations}
                    onAnswered={() => setReload((count) => count + 1)}
                    onOpen={(event) => {
                        setInvitationsOpen(false)
                        showEvent(event)
                    }}
                    onClose={() => setInvitationsOpen(false)}
                />
            ) : null}

            {occurrenceForm ? (
                <OccurrenceForm occurrence={occurrenceForm} onSaved={onSaved} onClose={() => setOccurrenceForm(null)} />
            ) : null}
        </main>
    )
}
