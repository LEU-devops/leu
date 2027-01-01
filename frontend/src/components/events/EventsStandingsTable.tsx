import { EVENT_FLAGS, type ModalityEvent, type Team } from '../../types/competition'
import { HEADER_CELL, STICKY_COLUMN, TABLE_FRAME } from '../copas/estilos'
import { formatPosition, formatRange, type EventsPlacement, type EventsStandings, type Range } from '../../types/standings'
import TeamLogo from '../bracket/TeamLogo'


function RangeText({ range, settledClass = 'text-leu-black' }: { range: Range; settledClass?: string }) {
    const isSettled = range.min === range.max
    return <span className={`tabular-nums ${isSettled ? `font-bold ${settledClass}` : 'text-leu-gray-700'}`}>{formatRange(range)}</span>
}

function EventHeader({ event }: { event: ModalityEvent }) {
    const hints = EVENT_FLAGS.filter((f) => event[f.key]).map((f) => f.hint.toLowerCase())
    const tags = [
        event.revezamento ? <span key="relay" className="text-amber-800">×2</span> : null,
        event.demonstrativa ? 'demo' : null,
        event.desempate ? 'desempate' : null,
        event.finished ? 'fim' : 'aberta',
    ].filter((t) => t !== null)
    return (
        <th scope="col" className={`${HEADER_CELL} text-center ${event.demonstrativa ? 'text-leu-gray-700/80' : ''}`} title={[event.name, ...hints, event.finished ? 'Encerrada' : 'Em andamento'].join(' · ')}>
            <span className="flex flex-col items-center gap-0.5">
                <span className="block max-w-32 truncate tracking-[0.5px]">{event.name}</span>
                <span className="text-[11px] font-normal tracking-normal normal-case">
                    {tags.map((tag, index) => (
                        <span key={index}>
                            {index > 0 ? ' · ' : ''}
                            {tag}
                        </span>
                    ))}
                </span>
            </span>
        </th>
    )
}

function EventPointsCell({ placement, event }: { placement: EventsPlacement; event: ModalityEvent }) {
    if (!event.finished)
        return (
            <td className="px-2 py-2 text-center text-leu-gray-700/80" title="Prova em andamento: pontua ao ser encerrada">
                …
            </td>
        )
    const cell = placement.events[event.id] ?? null
    if (!cell)
        return (
            <td className="px-2 py-2 text-center text-leu-gray-700/80" title="Não participou">
                –
            </td>
        )
    const scores = !event.demonstrativa
    return (
        <td className="px-2 py-1.5 text-center align-middle" title={`${cell.position}º lugar${scores ? ` · ${cell.points} pontos` : ' · demonstrativa, não pontua'}`}>
            <span className="flex flex-col items-center leading-tight">
                <span className={`tabular-nums ${scores ? 'font-semibold text-leu-black' : 'text-leu-gray-700'}`}>{scores ? cell.points : '–'}</span>
                <span className="text-[11px] tabular-nums text-leu-gray-700">{cell.position}º</span>
            </span>
        </td>
    )
}

interface Props {
    teams: Team[]
    events: ModalityEvent[]
    standings: EventsStandings
}

/**
 * The "Máx e Mín" of one events modality: a row per registered team with its points in every
 * finished event, the internal score, the final position and the points it takes to the overall standings.
 */
export default function EventsStandingsTable({ teams, events, standings }: Props) {
    const teamById = new Map(teams.map((t) => [t.id, t]))

    return (
        <div className={TABLE_FRAME}>
            <table className="w-full min-w-max border-collapse text-sm">
                <thead>
                    <tr className="border-b border-leu-gray-200">
                        <th scope="col" className={`${HEADER_CELL} ${STICKY_COLUMN} w-8 text-right`}>#</th>
                        <th scope="col" className={`${HEADER_CELL} ${STICKY_COLUMN} left-8 text-left`}>Time</th>
                        {events.map((event) => (
                            <EventHeader key={event.id} event={event} />
                        ))}
                        <th scope="col" className={`${HEADER_CELL} border-l border-leu-gray-200 text-right`} title="Soma dos pontos das provas encerradas (faixa enquanto houver provas abertas)">Pontos</th>
                        <th scope="col" className={`${HEADER_CELL} text-right`} title="Colocação final na modalidade">Coloc.</th>
                        <th scope="col" className={`${HEADER_CELL} text-right text-leu-red`} title="Pontos levados para a tabela geral">Geral</th>
                    </tr>
                </thead>
                <tbody>
                    {standings.placements.map((placement, index) => {
                        const team = teamById.get(placement.team_id)
                        const name = team?.name ?? `Time ${placement.team_id}`
                        const isChampion = placement.status === 'champion'
                        return (
                            <tr key={placement.team_id} className="group border-b border-leu-gray-200 last:border-0 hover:bg-leu-gray-100">
                                <td className={`${STICKY_COLUMN} px-2 py-2 text-right text-xs tabular-nums text-leu-gray-700`}>{index + 1}</td>
                                <th scope="row" className={`${STICKY_COLUMN} left-8 px-2 py-2 text-left font-medium text-leu-black`}>
                                    <span className="flex items-center gap-2">
                                        <TeamLogo name={name} className="h-6 w-6" />
                                        <span className="truncate">{name}</span>
                                        {isChampion ? <span className="text-[11px] font-semibold uppercase tracking-wider text-amber-800">campeão</span> : null}
                                    </span>
                                </th>
                                {events.map((event) => (
                                    <EventPointsCell key={event.id} placement={placement} event={event} />
                                ))}
                                <td className="border-l border-leu-gray-200 px-2 py-2 text-right text-base">
                                    <RangeText range={placement.score} />
                                </td>
                                <td className="px-2 py-2 text-right tabular-nums text-leu-gray-700" title={placement.status === 'alive' ? 'Ainda em disputa' : undefined}>
                                    {formatPosition(placement.position)}
                                </td>
                                <td className="px-2 py-2 text-right text-base">
                                    {placement.points ? (
                                        <RangeText range={placement.points} settledClass="text-leu-red" />
                                    ) : (
                                        <span className="text-leu-gray-700/80" title="Modalidade com menos de 3 times não pontua">–</span>
                                    )}
                                </td>
                            </tr>
                        )
                    })}
                </tbody>
            </table>
        </div>
    )
}
