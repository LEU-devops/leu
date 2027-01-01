import { useEffect, useState } from 'react'
import { INPUT_CLASS, SMALL_BUTTON, SMALL_PRIMARY } from '../copas/estilos'
import type { Editar } from '../../hooks/useEdicaoOtimista'
import type { BracketMatch, Team, TimeSlot, Venue } from '../../types/competition'
import Select from '../Select'
import ScheduleFields from '../schedule/ScheduleFields'
import { joinLocal, scheduleProblem, splitLocal, type ScheduleValue } from '../schedule/time'
import { agendarPartida, darResultado, desfazerResultado } from './edicoes'
import TeamLogo from './TeamLogo'

type Side = 'a' | 'b'

/** Leading number of a free-text score ("2 (4)" → 2), or null when there is none. */
function leadingNumber(score: string): number | null {
    const match = score.trim().match(/^-?\d+(?:[.,]\d+)?/)
    return match ? parseFloat(match[0].replace(',', '.')) : null
}

function impliedWinner(scoreA: string, scoreB: string): Side | null {
    const a = leadingNumber(scoreA)
    const b = leadingNumber(scoreB)
    if (a === null || b === null || a === b) return null
    return a > b ? 'a' : 'b'
}

const SECTION_TITLE = 'mb-2 text-xs font-bold uppercase tracking-label text-leu-gray-700'

interface Props {
    match: BracketMatch
    /** The match the winner advances to, when there is one. */
    nextMatch: BracketMatch | null
    stage: string
    venues: Venue[]
    /** The edition's default start times, offered as chips before the free picker. */
    timeSlots: TimeSlot[]
    /** The modality's default match duration, in minutes, and its sport (which picks the venues). */
    defaultMinutes: number
    sportId: number
    /** Every registered team, to pick the neutral teams (redator, mesário) from. */
    allTeams: Team[]
    onClose: () => void
    editar: Editar<BracketMatch[]>
}

export default function MatchDialog({ match, nextMatch, stage, venues, timeSlots, defaultMinutes, sportId, allTeams, onClose, editar }: Props) {
    const hasTeams = match.team_a_id !== null && match.team_b_id !== null
    const isFinished = match.winner_id !== null
    const isLocked = nextMatch !== null && nextMatch.winner_id !== null

    // Schedule
    const [schedule, setSchedule] = useState<ScheduleValue>({ ...splitLocal(match.scheduled_at), minutes: match.duration_minutes, venueId: match.venue_id })
    const [redatorId, setRedatorId] = useState<string>(match.redator_team_id === null ? 'none' : String(match.redator_team_id))
    const [mesarioId, setMesarioId] = useState<string>(match.mesario_team_id === null ? 'none' : String(match.mesario_team_id))

    // Result. String() guards against databases migrated while scores were still integer columns.
    const [scoreA, setScoreA] = useState(String(match.score_a ?? ''))
    const [scoreB, setScoreB] = useState(String(match.score_b ?? ''))
    const [winner, setWinner] = useState<Side | null>(isFinished ? (match.winner_id === match.team_a_id ? 'a' : 'b') : null)
    // W.O.: the winner is picked by hand and the scores are optional.
    const [isWalkover, setIsWalkover] = useState(match.walkover)
    // Once the user picks a winner by hand, the scores stop driving the toggle.
    const [isOverridden, setIsOverridden] = useState(isFinished)

    useEffect(() => {
        function onKeyDown(event: KeyboardEvent) {
            if (event.key === 'Escape') onClose()
        }
        document.addEventListener('keydown', onKeyDown)
        return () => document.removeEventListener('keydown', onKeyDown)
    }, [onClose])

    function changeScore(side: Side, value: string) {
        const nextA = side === 'a' ? value : scoreA
        const nextB = side === 'b' ? value : scoreB
        if (side === 'a') setScoreA(value)
        else setScoreB(value)
        if (!isOverridden) setWinner(impliedWinner(nextA, nextB))
    }

    function pickWinner(side: Side) {
        setWinner(side)
        setIsOverridden(true)
    }

    const problem = scheduleProblem(schedule)
    const scheduledAt = joinLocal(schedule.date, schedule.time)
    const neutralId = (value: string) => (value === 'none' ? null : Number(value))
    const scheduleChanged = scheduledAt !== (match.scheduled_at ? new Date(match.scheduled_at).toISOString() : null)
        || schedule.minutes !== match.duration_minutes
        || schedule.venueId !== match.venue_id
        || neutralId(redatorId) !== match.redator_team_id
        || neutralId(mesarioId) !== match.mesario_team_id
    const originalWinner: Side | null = isFinished ? (match.winner_id === match.team_a_id ? 'a' : 'b') : null
    const resultChanged = hasTeams && !isLocked && (scoreA !== String(match.score_a ?? '') || scoreB !== String(match.score_b ?? '') || winner !== originalWinner || isWalkover !== match.walkover)
    const resultProblem = resultChanged && winner === null ? (isWalkover ? 'Escolha quem venceu por W.O.' : 'Preencha os placares ou escolha o vencedor.') : null
    const canSave = (scheduleChanged || resultChanged) && problem === null && resultProblem === null

    /** Salva o que mudou e fecha: a chave já mostra a mudança, e uma falha aparece no aviso do pé da tela. */
    function save() {
        if (scheduleChanged)
            editar(agendarPartida(match, {
                scheduledAt,
                durationMinutes: schedule.minutes,
                venueId: schedule.venueId,
                redatorTeamId: neutralId(redatorId),
                mesarioTeamId: neutralId(mesarioId),
            }, allTeams, venues))
        if (resultChanged && winner) editar(darResultado(match, { scoreA, scoreB, winner, walkover: isWalkover }))
        onClose()
    }

    function undoResult() {
        editar(desfazerResultado(match))
        onClose()
    }

    // The neutral teams are other teams: the ones playing this match are not offered.
    const neutralOptions = (emptyLabel: string) => [
        { value: 'none', label: emptyLabel },
        ...allTeams
            .filter((t) => t.id !== match.team_a_id && t.id !== match.team_b_id)
            .map((t) => ({ value: String(t.id), label: t.name, icon: <TeamLogo name={t.name} /> })),
    ]
    const teams: { side: Side; name: string }[] = [
        { side: 'a', name: match.team_a_name ?? 'A definir' },
        { side: 'b', name: match.team_b_name ?? 'A definir' },
    ]

    return (
        <div className="fixed inset-0 z-100 flex items-center justify-center bg-leu-black/60 p-4" onClick={onClose}>
            <div
                role="dialog"
                aria-modal="true"
                aria-labelledby="match-dialog-title"
                className="max-h-[calc(100vh-2rem)] w-full max-w-lg overflow-y-auto lg:max-w-4xl rounded-card border border-leu-gray-200 bg-white p-4 shadow-2xl sm:p-5"
                onClick={(event) => event.stopPropagation()}
            >
                <p className="text-label font-bold uppercase tracking-label text-leu-red">{stage}</p>
                <h2 id="match-dialog-title" className="mt-0.5 mb-3 flex items-center gap-2 text-xl">
                    <span className="truncate">{teams[0].name}</span>
                    <span className="text-leu-gray-700">x</span>
                    <span className="truncate">{teams[1].name}</span>
                </h2>

                <div className="grid gap-4 lg:grid-cols-2 lg:gap-0">
                {/* --- Match data: when, where, neutral teams --- */}
                <section className="lg:pr-5">
                    <p className={SECTION_TITLE}>Dados da partida</p>
                    <ScheduleFields value={schedule} onChange={setSchedule} slots={timeSlots.map((slot) => slot.starts_at)} defaultMinutes={defaultMinutes} venues={venues} sportId={sportId} />
                    <div className="mt-2 grid grid-cols-[4.25rem_1fr_1fr] items-center gap-2">
                        <span className="text-xs font-bold text-leu-gray-700">Neutras</span>
                        <Select value={redatorId} options={neutralOptions('Sem redator')} onChange={setRedatorId} placeholder="Redator" className="min-h-8 rounded-full py-0.5 text-[13px]" />
                        <Select value={mesarioId} options={neutralOptions('Sem mesário')} onChange={setMesarioId} placeholder="Mesário" className="min-h-8 rounded-full py-0.5 text-[13px]" />
                    </div>
                    {problem ? <p className="mt-2 text-xs text-leu-gray-700">{problem}</p> : null}
                </section>

                {/* --- Result --- */}
                {hasTeams ? (
                    <section className="border-t border-leu-gray-200 pt-3 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-5">
                        <p className={SECTION_TITLE}>{isFinished ? 'Alterar resultado' : 'Resultado'}</p>
                        <label className="mb-2 flex cursor-pointer items-center gap-2 text-sm text-leu-black">
                            <input
                                type="checkbox"
                                className="h-4 w-4 accent-leu-red"
                                checked={isWalkover}
                                disabled={isLocked}
                                onChange={(event) => setIsWalkover(event.target.checked)}
                            />
                            Decidida por W.O.
                        </label>
                        <div className="space-y-2">
                            {teams.map(({ side, name }) => {
                                const score = side === 'a' ? scoreA : scoreB
                                const isWinner = winner === side
                                return (
                                    <div key={side} className={`flex items-center gap-2 rounded-card-sm border px-2.5 py-1.5 transition ${isWinner ? 'border-leu-red bg-leu-red-soft' : 'border-leu-gray-200 bg-leu-gray-100'}`}>
                                        <TeamLogo name={name} className="h-7 w-7" />
                                        <span className={`flex-1 truncate ${isWinner ? 'font-semibold text-leu-black' : 'text-leu-black'}`}>{name}</span>
                                        <input
                                            className={`${INPUT_CLASS} min-h-9 w-20 text-center`}
                                            value={score}
                                            placeholder={isWalkover ? '—' : '0'}
                                            disabled={isLocked}
                                            aria-label={`Placar de ${name}`}
                                            onChange={(event) => changeScore(side, event.target.value)}
                                        />
                                    </div>
                                )
                            })}
                        </div>

                        <p className="mt-3 mb-1.5 text-xs font-bold text-leu-gray-700">Vencedor</p>
                        <div className="grid grid-cols-2 gap-1 rounded-card-sm border border-leu-gray-200 bg-leu-gray-100 p-1" role="radiogroup" aria-label="Vencedor">
                            {teams.map(({ side, name }) => (
                                <button
                                    key={side}
                                    type="button"
                                    role="radio"
                                    aria-checked={winner === side}
                                    disabled={isLocked}
                                    onClick={() => pickWinner(side)}
                                    className={`flex items-center justify-center gap-2 rounded-xl px-3 py-1.5 text-sm font-medium transition disabled:cursor-not-allowed ${
                                        winner === side ? 'bg-leu-red text-white' : 'text-leu-gray-700 hover:bg-white'
                                    }`}
                                >
                                    <TeamLogo name={name} className="h-5 w-5" />
                                    <span className="truncate">{name}</span>
                                </button>
                            ))}
                        </div>

                        {isLocked ? (
                            <p className="mt-3 rounded-card-sm border border-leu-gray-200 bg-leu-gray-100 px-3 py-2 text-sm text-leu-gray-700">
                                A próxima partida já foi resolvida. Desfaça o resultado dela antes de alterar esta.
                            </p>
                        ) : null}

                        {isFinished ? (
                            <button type="button" className={`${SMALL_BUTTON} mt-2 -ml-3`} disabled={isLocked} onClick={undoResult}>
                                Desfazer resultado
                            </button>
                        ) : null}
                    </section>
                ) : (
                    <p className="self-start rounded-card-sm bg-leu-gray-100 px-3 py-2 text-sm text-leu-gray-700 lg:ml-5">O resultado é lançado quando os dois times estiverem definidos.</p>
                )}
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-end gap-2 border-t border-leu-gray-200 pt-3">
                    {resultProblem ? <span className="mr-auto text-xs text-leu-gray-700">{resultProblem}</span> : null}
                    <button type="button" className={SMALL_BUTTON} onClick={onClose}>{scheduleChanged || resultChanged ? 'Cancelar' : 'Fechar'}</button>
                    <button type="button" className={SMALL_PRIMARY} disabled={!canSave} onClick={save}>Salvar</button>
                </div>
            </div>
        </div>
    )
}
