import { useState } from 'react'
import { formatMinutes } from '../schedule/time'
import type { Editar } from '../../hooks/useEdicaoOtimista'
import { useGerenciaCopas } from '../../auth/useAuth'
import { formatSchedule, stageLabel, type BracketMatch, type Team, type TimeSlot, type Venue } from '../../types/competition'
import BracketLayout, { type BracketRound } from './BracketLayout'
import MatchDialog from './MatchDialog'
import Neutrals from './Neutrals'
import TeamLogo from './TeamLogo'

function TeamRow({ name, score, isWinner }: { name: string | null; score: string | null; isWinner: boolean }) {
    return (
        <div className={`flex h-6 items-center gap-1.5 px-2 ${isWinner ? 'bg-leu-red-soft text-leu-black' : 'text-leu-gray-700'}`}>
            {name ? <TeamLogo name={name} className="h-4.5 w-4.5" /> : <span className="h-4.5 w-4.5 shrink-0 rounded-full border border-dashed border-leu-gray-400" />}
            <span className={`flex-1 truncate text-[13px] ${name ? '' : 'italic'} ${isWinner ? 'font-semibold' : ''}`}>{name ?? 'A definir'}</span>
            {score !== null ? <span className="shrink-0 text-[13px] font-semibold tabular-nums">{score}</span> : null}
        </div>
    )
}

const compactWhen = new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })

function MatchCard({ match, venue, onClick }: { match: BracketMatch; venue: Venue | null; onClick?: () => void }) {
    const when = formatSchedule(match.scheduled_at)
    const short = match.scheduled_at ? compactWhen.format(new Date(match.scheduled_at)).replace(',', '') : null
    const neutrals = match.redator_team_name || match.mesario_team_name ? `Redator: ${match.redator_team_name ?? '—'} · Mesário: ${match.mesario_team_name ?? '—'}` : null
    const title = [when ?? 'Sem data', venue?.path ?? match.venue_name ?? 'Sem local', match.duration_minutes ? formatMinutes(match.duration_minutes) : null, neutrals].filter(Boolean).join('\n')
    const content = (
        <>
            <TeamRow name={match.team_a_name} score={match.score_a} isWinner={match.winner_id !== null && match.winner_id === match.team_a_id} />
            <TeamRow name={match.team_b_name} score={match.score_b} isWinner={match.winner_id !== null && match.winner_id === match.team_b_id} />
            {/* When and where in one line, then the neutral teams' logos (their names are in the tooltip). */}
            <p className="flex h-4.5 items-center gap-1 truncate border-t border-leu-gray-200 bg-leu-gray-100 px-2 text-[11px] leading-none text-leu-gray-700">
                {match.status === 'live' ? <span className="font-bold uppercase text-leu-red">Ao vivo</span> : null}
                {match.walkover ? <span className="font-bold uppercase">W.O.</span> : null}
                <span className={`truncate ${when || match.venue_id !== null ? '' : 'italic opacity-80'}`}>
                    {[short, venue?.display_name ?? match.venue_name].filter(Boolean).join(' · ') || 'A agendar'}
                </span>
                <Neutrals redator={match.redator_team_name} mesario={match.mesario_team_name} logoClassName="h-3 w-3" className="ml-auto" />
            </p>
        </>
    )
    const className = 'flex w-44 flex-col overflow-hidden rounded-lg border border-leu-gray-200 bg-white text-left'

    if (!onClick) return <div className={className} title={title}>{content}</div>
    return (
        <button type="button" onClick={onClick} title={title} className={`${className} cursor-pointer transition hover:border-leu-red focus-visible:border-leu-red`}>
            {content}
        </button>
    )
}

interface Props {
    matches: BracketMatch[]
    venues: Venue[]
    timeSlots: TimeSlot[]
    teams: Team[]
    /** The modality's default match duration, in minutes, and its sport (which picks the venues). */
    defaultMinutes: number
    sportId: number
    /** Changes a match; without it the bracket is read-only. */
    editar?: Editar<BracketMatch[]>
}

export default function BracketView({ matches, venues, timeSlots, teams, defaultMinutes, sportId, editar }: Props) {
    const [editingId, setEditingId] = useState<number | null>(null)
    const canEdit = useGerenciaCopas() && editar !== undefined
    const venueById = new Map(venues.map((v) => [v.id, v]))

    const totalRounds = Math.max(...matches.map((m) => m.round))
    const size = 2 ** totalRounds

    // Cells are indexed by position; a first-round position without a match is a bye.
    const rounds: BracketRound[] = []
    for (let round = 1; round <= totalRounds; round++) {
        const byPosition = new Map(matches.filter((m) => m.round === round).map((m) => [m.position, m]))
        rounds.push({
            label: stageLabel(totalRounds - round),
            cells: Array.from({ length: size / 2 ** round }, (_, position) => {
                const match = byPosition.get(position)
                if (!match) return null
                const venue = match.venue_id === null ? null : (venueById.get(match.venue_id) ?? null)
                return <MatchCard key={match.id} match={match} venue={venue} onClick={canEdit ? () => setEditingId(match.id) : undefined} />
            }),
        })
    }

    const editing = matches.find((m) => m.id === editingId) ?? null

    return (
        <>
            <BracketLayout rounds={rounds} />
            {editing && editar ? (
                <MatchDialog
                    key={editing.id}
                    match={editing}
                    nextMatch={matches.find((m) => m.id === editing.next_match_id) ?? null}
                    stage={stageLabel(totalRounds - editing.round)}
                    venues={venues}
                    timeSlots={timeSlots}
                    defaultMinutes={defaultMinutes}
                    sportId={sportId}
                    allTeams={teams}
                    onClose={() => setEditingId(null)}
                    editar={editar}
                />
            ) : null}
        </>
    )
}
