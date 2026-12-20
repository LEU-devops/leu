import { useState, type ReactNode } from 'react'
import { useGerenciaCopas } from '../../auth/useAuth'
import { formatSchedule, stageLabel, type BracketMatch, type Team, type TimeSlot, type Venue } from '../../types/competition'
import BracketLayout, { type BracketRound } from './BracketLayout'
import MatchDialog from './MatchDialog'
import TeamLogo from './TeamLogo'

function TeamRow({ name, score, isWinner }: { name: string | null; score: string | null; isWinner: boolean }) {
    return (
        <div className={`flex items-center gap-2 px-3 py-1.5 ${isWinner ? 'bg-leu-red-soft text-leu-black' : 'text-leu-gray-700'}`}>
            {name ? <TeamLogo name={name} /> : <span className="h-7 w-7 shrink-0 rounded-full border border-dashed border-leu-gray-400" />}
            <span className={`flex-1 truncate text-sm ${name ? '' : 'italic text-leu-gray-700'} ${isWinner ? 'font-semibold' : ''}`}>
                {name ?? 'A definir'}
            </span>
            {score !== null ? <span className="shrink-0 text-sm font-semibold tabular-nums">{score}</span> : null}
        </div>
    )
}

function InfoLine({ children, muted, title }: { children: ReactNode; muted?: boolean; title?: string }) {
    return (
        <p className={`flex min-w-0 items-center gap-1 truncate text-xs leading-4 ${muted ? 'italic text-leu-gray-700/80' : 'text-leu-gray-700'}`} title={title}>
            {children}
        </p>
    )
}

function MatchCard({ match, venuePath, onClick }: { match: BracketMatch; venuePath: string | null; onClick?: () => void }) {
    const when = formatSchedule(match.scheduled_at)
    const content = (
        <>
            {/* Teams */}
            <div className="w-32 shrink-0">
                <TeamRow name={match.team_a_name} score={match.score_a} isWinner={match.winner_id !== null && match.winner_id === match.team_a_id} />
                <div className="border-t border-leu-gray-200" />
                <TeamRow name={match.team_b_name} score={match.score_b} isWinner={match.winner_id !== null && match.winner_id === match.team_b_id} />
            </div>

            {/* When, where, W.O. and the neutral teams (redator, mesário) */}
            <div className="flex w-32 min-w-0 flex-col justify-center gap-0.5 border-l border-leu-gray-200 bg-leu-gray-100 px-2 py-1">
                {match.status === 'live' ? <InfoLine><span className="font-semibold uppercase tracking-widest text-leu-red">Ao vivo</span></InfoLine> : null}
                {match.walkover ? <InfoLine title="Decidida por W.O."><span className="font-semibold uppercase tracking-widest text-leu-gray-700">W.O.</span></InfoLine> : null}
                <InfoLine muted={!when}>{when ?? 'Sem data'}</InfoLine>
                <InfoLine muted={!venuePath} title={venuePath ?? undefined}>{venuePath ?? 'Sem local'}</InfoLine>
                {match.redator_team_name || match.mesario_team_name ? (
                    <InfoLine title={`Redator: ${match.redator_team_name ?? '—'} · Mesário: ${match.mesario_team_name ?? '—'}`}>
                        <span className="shrink-0">Red.</span>
                        {match.redator_team_name ? <TeamLogo name={match.redator_team_name} className="h-4 w-4" /> : <span className="text-leu-gray-700/80">—</span>}
                        <span className="ml-1 shrink-0">Mes.</span>
                        {match.mesario_team_name ? <TeamLogo name={match.mesario_team_name} className="h-4 w-4" /> : <span className="text-leu-gray-700/80">—</span>}
                    </InfoLine>
                ) : null}
            </div>
        </>
    )
    const className = 'flex overflow-hidden rounded-xl border border-leu-gray-200 bg-white text-left'

    if (!onClick) return <div className={className}>{content}</div>
    return (
        <button type="button" onClick={onClick} className={`${className} cursor-pointer transition hover:border-leu-red focus-visible:border-leu-red`}>
            {content}
        </button>
    )
}

interface Props {
    matches: BracketMatch[]
    venues: Venue[]
    timeSlots: TimeSlot[]
    teams: Team[]
    /** Called with the updated bracket after a match is edited. */
    onChange?: (matches: BracketMatch[]) => void
}

export default function BracketView({ matches, venues, timeSlots, teams, onChange }: Props) {
    const [editingId, setEditingId] = useState<number | null>(null)
    const canEdit = useGerenciaCopas() && onChange !== undefined
    const venuePathById = new Map(venues.map((v) => [v.id, v.path]))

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
                const venuePath = match.venue_id === null ? null : (venuePathById.get(match.venue_id) ?? match.venue_name)
                return <MatchCard key={match.id} match={match} venuePath={venuePath} onClick={canEdit ? () => setEditingId(match.id) : undefined} />
            }),
        })
    }

    const editing = matches.find((m) => m.id === editingId) ?? null

    return (
        <>
            {canEdit ? <p className="mb-3 text-sm text-leu-gray-700">Clique em uma partida para agendar ou dar o resultado.</p> : null}
            <BracketLayout rounds={rounds} />
            {editing && onChange ? (
                <MatchDialog
                    key={editing.id}
                    match={editing}
                    nextMatch={matches.find((m) => m.id === editing.next_match_id) ?? null}
                    stage={stageLabel(totalRounds - editing.round)}
                    venues={venues}
                    timeSlots={timeSlots}
                    allTeams={teams}
                    onClose={() => setEditingId(null)}
                    onChange={onChange}
                />
            ) : null}
        </>
    )
}
