import { useState } from 'react'
import type { CalendarEventType } from '../../types/calendar'
import { CALENDAR_EVENT_TYPES } from '../../types/calendar'
import type { OrganizationSummary, SportsTeam } from '../../types/sports'
import { TYPE_LABELS } from '../../utils/calendar'
import OrganizationLogo from '../OrganizationLogo'

export interface FilterValue {
    organizationIds: number[]
    teamIds: number[]
    types: CalendarEventType[]
}

interface Props {
    organizations: OrganizationSummary[]
    teams: SportsTeam[]
    value: FilterValue
    onChange: (value: FilterValue) => void
}

function toggle<T>(list: T[], item: T): T[] {
    return list.includes(item) ? list.filter((value) => value !== item) : [...list, item]
}

function chipClass(active: boolean): string {
    return `inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1 text-xs transition ${
        active ? 'border-red-600 bg-red-950/50 text-zinc-50' : 'border-white/10 text-zinc-300 hover:bg-white/10'
    }`
}

/** Collapsible filters by type, organization and team. Teams are narrowed to the chosen organizations. */
export default function CalendarFilters({ organizations, teams, value, onChange }: Props) {
    const [open, setOpen] = useState(false)
    const count = value.organizationIds.length + value.teamIds.length + value.types.length
    const visibleTeams = value.organizationIds.length > 0
        ? teams.filter((team) => value.organizationIds.includes(team.organization.id))
        : teams

    return (
        <div className="rounded-2xl border border-white/10 bg-white/[0.03]">
            <div className="flex items-center justify-between gap-2 px-3 py-2">
                <button type="button" onClick={() => setOpen((current) => !current)} className="flex items-center gap-2 text-sm text-zinc-200" aria-expanded={open}>
                    <span aria-hidden="true">{open ? '▾' : '▸'}</span>
                    Filtros
                    {count > 0 ? <span className="rounded-full bg-red-600 px-2 py-0.5 text-[11px] font-semibold text-white">{count}</span> : null}
                </button>
                {count > 0 ? (
                    <button type="button" onClick={() => onChange({ organizationIds: [], teamIds: [], types: [] })} className="text-xs text-zinc-400 hover:text-zinc-200">
                        Limpar
                    </button>
                ) : null}
            </div>

            {open ? (
                <div className="space-y-3 border-t border-white/10 px-3 py-3">
                    <section>
                        <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-[0.15em] text-zinc-500">Tipo</p>
                        <div className="flex flex-wrap gap-1.5">
                            {CALENDAR_EVENT_TYPES.map((type) => (
                                <button key={type} type="button" className={chipClass(value.types.includes(type))} onClick={() => onChange({ ...value, types: toggle(value.types, type) })}>
                                    {TYPE_LABELS[type]}
                                </button>
                            ))}
                        </div>
                    </section>

                    <section>
                        <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-[0.15em] text-zinc-500">Entidade</p>
                        <div className="flex flex-wrap gap-1.5">
                            {organizations.map((organization) => (
                                <button
                                    key={organization.id}
                                    type="button"
                                    className={chipClass(value.organizationIds.includes(organization.id))}
                                    onClick={() => {
                                        const organizationIds = toggle(value.organizationIds, organization.id)
                                        // Drop teams of organizations no longer chosen.
                                        const teamIds = organizationIds.length === 0
                                            ? value.teamIds
                                            : value.teamIds.filter((id) => organizationIds.includes(teams.find((team) => team.id === id)?.organization.id ?? -1))
                                        onChange({ ...value, organizationIds, teamIds })
                                    }}
                                >
                                    <OrganizationLogo organization={organization} className="h-4 w-4 rounded-md! p-0!" />
                                    {organization.name}
                                </button>
                            ))}
                        </div>
                    </section>

                    {visibleTeams.length > 0 ? (
                        <section>
                            <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-[0.15em] text-zinc-500">Time</p>
                            <div className="flex flex-wrap gap-1.5">
                                {visibleTeams.map((team) => (
                                    <button key={team.id} type="button" className={chipClass(value.teamIds.includes(team.id))} onClick={() => onChange({ ...value, teamIds: toggle(value.teamIds, team.id) })}>
                                        {team.name}
                                        <span className="text-zinc-500">{team.organization.name}</span>
                                    </button>
                                ))}
                            </div>
                        </section>
                    ) : null}
                </div>
            ) : null}
        </div>
    )
}
