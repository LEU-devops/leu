import { useState, type KeyboardEvent } from 'react'
import { Link } from 'react-router-dom'
import { rotasCopa } from '../../config/navegacao'
import { HEADER_CELL, STICKY_COLUMN, TABLE_FRAME } from '../copas/estilos'
import TeamLogo from '../bracket/TeamLogo'
import { isEventsModality } from '../../types/competition'
import { formatPosition, formatRange, type Range, type Standings, type StandingsCell, type StandingsModality, type StandingsTeam } from '../../types/standings'


/** Highest maximum first; ties broken by the minimum, then by name. */
function compareTeams(a: StandingsTeam, b: StandingsTeam): number {
    return b.total.max - a.total.max || b.total.min - a.total.min || a.name.localeCompare(b.name)
}

function RangeText({ range, settledClass = 'text-leu-black' }: { range: Range; settledClass?: string }) {
    const isSettled = range.min === range.max
    return <span className={`tabular-nums ${isSettled ? `font-bold ${settledClass}` : 'text-leu-gray-700'}`}>{formatRange(range)}</span>
}

function ModalityHeader({ modality }: { modality: StandingsModality }) {
    const hasBracket = modality.team_count > 0
    const notStarted = isEventsModality(modality.type) ? 'Sem inscritos' : 'Sem chave'
    const state = modality.error ? 'Erro ao pontuar' : !hasBracket ? notStarted : modality.finished ? 'Encerrada' : 'Em andamento'
    const title = `${modality.name} · ${state}${hasBracket ? ` · ${modality.team_count} times` : ''}${modality.error ? `\n${modality.error}` : ''}`
    return (
        <th scope="col" className={`${HEADER_CELL} text-center ${hasBracket && !modality.error ? '' : 'text-leu-gray-700/80'}`} title={title}>
            <span className="flex flex-col items-center gap-0.5">
                <span className="tracking-[1px]">{modality.code}</span>
                <span className="text-[11px] font-normal tracking-normal normal-case">
                    {modality.error ? <span className="text-amber-800">erro</span> : !hasBracket ? '—' : modality.finished ? 'fim' : `${modality.team_count} times`}
                </span>
            </span>
        </th>
    )
}

function PointsCell({ cell }: { cell: StandingsCell | null }) {
    if (!cell) return <td className="px-2 py-2 text-center text-leu-gray-700/80">–</td>

    const title = `Colocação: ${formatPosition(cell.position)}${cell.status === 'alive' ? ' (ainda em jogo)' : ''}${cell.walkover_loss ? '\nDerrota por W.O.: não pontua' : ''}`
    return (
        <td className="px-2 py-1.5 text-center align-middle" title={title}>
            <span className="flex flex-col items-center leading-tight">
                {cell.points ? (
                    <RangeText range={cell.points} settledClass={cell.walkover_loss ? 'text-leu-gray-700' : 'text-leu-black'} />
                ) : (
                    <span className="text-leu-gray-700/80" title="Modalidade com menos de 3 times não pontua">–</span>
                )}
                <span className={`text-[11px] tabular-nums ${cell.walkover_loss ? 'font-semibold text-amber-800' : 'text-leu-gray-700'}`}>
                    {cell.walkover_loss ? 'W.O.' : formatPosition(cell.position)}
                </span>
            </span>
        </td>
    )
}

/** On/off switch for the supporters bonus. */
function BonusToggle({ team, disabled, onChange }: { team: StandingsTeam; disabled: boolean; onChange: (earned: boolean) => void }) {
    const earned = team.bonus_torcida.earned
    return (
        <button
            type="button"
            role="switch"
            aria-checked={earned}
            aria-label={`Bônus de torcida de ${team.name}`}
            disabled={disabled}
            onClick={() => onChange(!earned)}
            className={`inline-flex h-6 w-11 shrink-0 items-center rounded-full border transition disabled:cursor-not-allowed disabled:opacity-50 ${
                earned ? 'border-emerald-700 bg-emerald-700' : 'border-leu-gray-400 bg-leu-gray-200'
            }`}
        >
            <span className={`h-5 w-5 rounded-full bg-white shadow transition ${earned ? 'translate-x-5' : 'translate-x-0.5'}`} />
        </button>
    )
}

/**
 * Numeric box for the penalty. The value is sent when the box loses focus or on Enter.
 * Rendered with `key={team.penalty_points}` so the draft resets whenever the server value changes.
 */
function PenaltyInput({ team, disabled, onChange }: { team: StandingsTeam; disabled: boolean; onChange: (points: number) => void }) {
    const [draft, setDraft] = useState(String(team.penalty_points))

    function commit() {
        const points = Number(draft)
        if (!Number.isInteger(points) || points < 0) {
            setDraft(String(team.penalty_points))
            return
        }
        if (points !== team.penalty_points) onChange(points)
    }

    function onKeyDown(event: KeyboardEvent<HTMLInputElement>) {
        if (event.key === 'Enter') event.currentTarget.blur()
        if (event.key === 'Escape') {
            setDraft(String(team.penalty_points))
            event.currentTarget.blur()
        }
    }

    return (
        <input
            type="number"
            min={0}
            step={1}
            inputMode="numeric"
            value={draft}
            disabled={disabled}
            aria-label={`Penalidade de ${team.name}`}
            onChange={(event) => setDraft(event.target.value)}
            onBlur={commit}
            onKeyDown={onKeyDown}
            className={`w-16 rounded-lg border px-2 py-1 text-center tabular-nums transition focus:border-leu-red disabled:cursor-not-allowed disabled:opacity-50 ${
                team.penalty_points > 0 ? 'border-leu-red bg-leu-red-soft font-semibold text-leu-red' : 'border-leu-gray-400 bg-white text-leu-gray-700'
            }`}
        />
    )
}

interface Props {
    standings: Standings
    /** When set, the bonus and penalty columns become editable. */
    onScoringChange?: (teamId: number, scoring: { bonusTorcida?: boolean; penaltyPoints?: number }) => Promise<void>
    /** Id of the team whose scoring is being saved. */
    savingTeamId?: number | null
}

export default function StandingsTable({ standings, onScoringChange, savingTeamId = null }: Props) {
    const teams = [...standings.teams].sort(compareTeams)
    const modalities = standings.modalities
    const canEdit = onScoringChange !== undefined

    return (
        <div className={TABLE_FRAME}>
            <table className="w-full min-w-max border-collapse text-sm">
                <thead>
                    <tr className="border-b border-leu-gray-200">
                        <th scope="col" className={`${HEADER_CELL} ${STICKY_COLUMN} w-8 text-right`}>#</th>
                        <th scope="col" className={`${HEADER_CELL} ${STICKY_COLUMN} left-8 text-left`}>Time</th>
                        {modalities.map((modality) => (
                            <ModalityHeader key={modality.code} modality={modality} />
                        ))}
                        <th scope="col" className={`${HEADER_CELL} border-l border-leu-gray-200 text-center`} title="Bônus de torcida (2 pontos)">Torcida</th>
                        <th scope="col" className={`${HEADER_CELL} text-center`} title="Pontos de penalidade">Pen.</th>
                        <th scope="col" className={`${HEADER_CELL} text-right text-leu-red`}>Máx</th>
                        <th scope="col" className={`${HEADER_CELL} text-right`}>Mín</th>
                    </tr>
                </thead>
                <tbody>
                    {teams.map((team, index) => {
                        const isSaving = savingTeamId === team.id
                        return (
                            <tr key={team.id} className={`group border-b border-leu-gray-200 last:border-0 hover:bg-leu-gray-100 ${isSaving ? 'opacity-60' : ''}`}>
                                <td className={`${STICKY_COLUMN} px-2 py-2 text-right text-xs tabular-nums text-leu-gray-700`}>{index + 1}</td>
                                <th scope="row" className={`${STICKY_COLUMN} left-8 px-2 py-2 text-left font-medium text-leu-black`}>
                                    <span className="flex items-center gap-2">
                                        <TeamLogo name={team.name} className="h-6 w-6" />
                                        <Link to={`${rotasCopa.entidades}/${team.id}`} className="truncate underline-offset-4 hover:underline">{team.name}</Link>
                                    </span>
                                </th>
                                {modalities.map((modality) => (
                                    <PointsCell key={modality.code} cell={team.modalities[modality.code] ?? null} />
                                ))}
                                <td className="border-l border-leu-gray-200 px-2 py-1.5 text-center align-middle">
                                    {canEdit ? (
                                        <span className="inline-flex items-center justify-center gap-2">
                                            <BonusToggle team={team} disabled={isSaving} onChange={(earned) => onScoringChange(team.id, { bonusTorcida: earned })} />
                                            <span className={`w-6 text-left text-xs tabular-nums ${team.bonus_torcida.earned ? 'font-semibold text-emerald-700' : 'text-leu-gray-700/80'}`}>
                                                {team.bonus_torcida.earned ? `+${team.bonus_torcida.points}` : '–'}
                                            </span>
                                        </span>
                                    ) : team.bonus_torcida.earned ? (
                                        <span className="font-semibold tabular-nums text-emerald-700">+{team.bonus_torcida.points}</span>
                                    ) : (
                                        <span className="text-leu-gray-700/80">–</span>
                                    )}
                                </td>
                                <td className="px-2 py-1.5 text-center align-middle">
                                    {canEdit ? (
                                        <PenaltyInput key={team.penalty_points} team={team} disabled={isSaving} onChange={(points) => onScoringChange(team.id, { penaltyPoints: points })} />
                                    ) : team.penalty_points > 0 ? (
                                        <span className="font-semibold tabular-nums text-leu-red">−{team.penalty_points}</span>
                                    ) : (
                                        <span className="text-leu-gray-700/80">–</span>
                                    )}
                                </td>
                                <td className="px-2 py-2 text-right text-base">
                                    <RangeText range={{ min: team.total.max, max: team.total.max }} />
                                </td>
                                <td className="px-2 py-2 text-right text-base">
                                    <RangeText range={{ min: team.total.min, max: team.total.min }} settledClass="text-leu-gray-700" />
                                </td>
                            </tr>
                        )
                    })}
                </tbody>
            </table>
        </div>
    )
}
