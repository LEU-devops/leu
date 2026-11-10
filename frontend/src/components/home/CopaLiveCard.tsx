import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import Loading from '../Loading'
import { editionLabel, useEdition } from '../../contexts/edition'
import { getEditionResults, getMatches, getStandings } from '../../services/competition'
import type { CopaEdition, ScheduledMatch } from '../../types/competition'
import { formatRange, type Range } from '../../types/standings'
import { ArrowIcon } from './icons'

interface LeaderRow {
    name: string
    /** Final points, or the Máx e Mín range while the edition is running. */
    points: string
}

interface Snapshot {
    editionId: number
    leaders: LeaderRow[]
    upcoming: ScheduledMatch[]
}

const MEDALS = ['#facc15', '#d4d4d8', '#d97706']

const dateFormat = new Intl.DateTimeFormat('pt-BR', { weekday: 'short', day: '2-digit', month: '2-digit' })
const timeFormat = new Intl.DateTimeFormat('pt-BR', { hour: '2-digit', minute: '2-digit' })

function byRange(a: { total: Range }, b: { total: Range }): number {
    return b.total.max - a.total.max || b.total.min - a.total.min
}

/** Top 3 and the next matches of an edition: the saved results once closed, else the live Máx e Mín. */
async function loadSnapshot(edition: CopaEdition): Promise<Snapshot> {
    if (edition.finished) {
        const results = await getEditionResults(edition.id)
        const leaders = [...results.overall]
            .sort((a, b) => a.position - b.position)
            .slice(0, 3)
            .map((entry) => ({ name: entry.name, points: entry.points === null ? '' : `${entry.points} pts` }))
        return { editionId: edition.id, leaders, upcoming: [] }
    }

    const [standings, matches] = await Promise.all([getStandings(edition.id), getMatches(edition.id)])
    const now = Date.now()
    const leaders = [...standings.teams]
        .sort(byRange)
        .slice(0, 3)
        .map((team) => ({ name: team.name, points: `${formatRange(team.total)} pts` }))
    const upcoming = matches
        .filter((match) => match.scheduled_at && match.status === 'scheduled' &&new Date(match.scheduled_at).getTime() >= now)
        .sort((a, b) => (a.scheduled_at ?? '').localeCompare(b.scheduled_at ?? ''))
        .slice(0, 3)
    return { editionId: edition.id, leaders, upcoming }
}

/** Hero card with the current Copa edition at a glance. */
export default function CopaLiveCard() {
    const { edition } = useEdition()
    const [snapshot, setSnapshot] = useState<Snapshot | null>(null)
    const [failed, setFailed] = useState(false)

    useEffect(() => {
        if (!edition)
            return
        let cancelled = false
        loadSnapshot(edition)
            .then((data) => !cancelled && setSnapshot(data))
            .catch(() => !cancelled && setFailed(true))
        return () => {
            cancelled = true
        }
    }, [edition])

    const data = snapshot && snapshot.editionId === edition?.id ? snapshot : null

    return (
        <div className="relative overflow-hidden rounded-3xl border border-white/10 bg-zinc-950/80 p-5 shadow-2xl shadow-red-950/30 backdrop-blur-xl sm:p-6">
            <div className="pointer-events-none absolute -top-24 -right-24 h-56 w-56 rounded-full bg-red-600/20 blur-3xl" />

            <div className="relative flex items-start justify-between gap-3">
                <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.25em] text-zinc-500">Copa</p>
                    <p className="mt-1 text-xl font-semibold tracking-tight text-zinc-50">{edition ? editionLabel(edition) : 'Edição atual'}</p>
                </div>
                {edition ? (
                    edition.finished ? (
                        <span className="rounded-full border border-white/10 bg-white/5 px-2.5 py-1 text-xs text-zinc-400">Encerrada</span>
                    ) : (
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-red-500/30 bg-red-950/50 px-2.5 py-1 text-xs font-medium text-red-200">
                            <span className="relative flex h-2 w-2">
                                <span className="absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75 motion-safe:animate-ping" />
                                <span className="relative inline-flex h-2 w-2 rounded-full bg-red-500" />
                            </span>
                            Em andamento
                        </span>
                    )
                ) : null}
            </div>

            <div className="relative mt-5 space-y-5">
                {failed ? <p className="text-sm text-zinc-400">Não foi possível carregar a Copa agora.</p> : null}
                {!failed && !data ? <div className="h-40"><Loading /></div> : null}

                {data ? (
                    <section>
                        <p className="mb-2 text-xs font-medium text-zinc-500">{edition?.finished ? 'Classificação final' : 'Liderança (Máx e Mín)'}</p>
                        {data.leaders.length === 0 ? (
                            <p className="text-sm text-zinc-500">Nenhum time na edição ainda.</p>
                        ) : (
                            <ol className="space-y-1.5">
                                {data.leaders.map((row, index) => (
                                    <li key={row.name} className="flex items-center gap-3 rounded-2xl bg-white/[0.04] px-3 py-2">
                                        <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold text-black" style={{ background: MEDALS[index] }}>
                                            {index + 1}
                                        </span>
                                        <span className="min-w-0 flex-1 truncate text-sm font-medium text-zinc-100">{row.name}</span>
                                        <span className="shrink-0 text-sm tabular-nums text-zinc-400">{row.points}</span>
                                    </li>
                                ))}
                            </ol>
                        )}
                    </section>
                ) : null}

                {data && !edition?.finished ? (
                    <section>
                        <p className="mb-2 text-xs font-medium text-zinc-500">Próximos jogos</p>
                        {data.upcoming.length === 0 ? (
                            <p className="text-sm text-zinc-500">Nenhum jogo marcado por enquanto.</p>
                        ) : (
                            <ul className="divide-y divide-white/5">
                                {data.upcoming.map((match) => {
                                    const date = new Date(match.scheduled_at!)
                                    return (
                                        <li key={`${match.modality_code}-${match.id}`} className="flex items-center gap-3 py-2">
                                            <div className="w-14 shrink-0 text-center">
                                                <p className="text-[11px] uppercase text-zinc-500">{dateFormat.format(date)}</p>
                                                <p className="text-sm font-semibold tabular-nums text-zinc-200">{timeFormat.format(date)}</p>
                                            </div>
                                            <div className="min-w-0 flex-1">
                                                <p className="truncate text-sm text-zinc-100">
                                                    {match.team_a_name ?? 'A definir'} <span className="text-zinc-500">×</span> {match.team_b_name ?? 'A definir'}
                                                </p>
                                                <p className="truncate text-xs text-zinc-500">
                                                    {match.modality_name}{match.venue_name ? ` · ${match.venue_name}` : ''}
                                                </p>
                                            </div>
                                        </li>
                                    )
                                })}
                            </ul>
                        )}
                    </section>
                ) : null}
            </div>

            <Link
                to={edition?.finished ? '/copa/max-min' : '/copa/tabela'}
                className="group relative mt-5 flex items-center justify-between rounded-2xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm font-medium text-zinc-100 transition hover:border-red-500/40 hover:bg-red-950/40"
            >
                {edition?.finished ? 'Ver resultados' : 'Ver tabela completa'}
                <ArrowIcon className="h-4 w-4 transition group-hover:translate-x-0.5" />
            </Link>
        </div>
    )
}
