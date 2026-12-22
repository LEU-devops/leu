import type { ScheduledEvent, ScheduledMatch, Stage } from '../../types/competition'
import { TABLE_FRAME } from '../copas/estilos'
import Neutrals from '../bracket/Neutrals'
import TeamLogo from '../bracket/TeamLogo'
import { buildHeader, formatDay, formatTime, ROW_HEIGHT_REM, type Column, type Day, type ScheduleItem } from './layout'

const STAGE_NAMES: Record<Stage, string> = { r16: 'Oitavas', qf: 'Quartas', sf: 'Semifinal', final: 'Final' }

function TeamSide({ name, isWinner, align }: { name: string | null; isWinner: boolean; align: 'left' | 'right' }) {
    const label = (
        <span className={`min-w-0 truncate text-xs ${name ? (isWinner ? 'font-semibold text-leu-black' : 'text-leu-gray-700') : 'italic text-leu-gray-700'}`}>
            {name ?? 'A definir'}
        </span>
    )
    const logo = name ? <TeamLogo name={name} className="h-5 w-5" /> : <span className="h-5 w-5 shrink-0 rounded-full border border-dashed border-leu-gray-400" />
    return (
        <div className={`flex min-w-0 flex-1 items-center gap-1 ${align === 'left' ? 'justify-end' : ''}`}>
            {align === 'left' ? label : logo}
            {align === 'left' ? logo : label}
        </div>
    )
}

function Score({ value, isWinner }: { value: string | null; isWinner: boolean }) {
    return <span className={`w-5 shrink-0 text-center text-xs tabular-nums ${isWinner ? 'font-bold text-leu-black' : 'text-leu-gray-700'}`}>{value ?? ''}</span>
}

function Code({ code, title }: { code: string; title: string }) {
    return <span className="shrink-0 rounded bg-leu-gray-200 px-1 text-[11px] font-bold tracking-wider text-leu-black" title={title}>{code}</span>
}

function timeRange(item: ScheduleItem): string {
    return `${formatTime(item.at)}–${formatTime(new Date(item.at.getTime() + item.minutes * 60_000))}`
}

/** A match; the shorter its slot, the less it shows (the rest is in the tooltip). */
function MatchCard({ item, match }: { item: ScheduleItem; match: ScheduledMatch }) {
    const aWins = match.winner_id !== null && match.winner_id === match.team_a_id
    const bWins = match.winner_id !== null && match.winner_id === match.team_b_id
    const hasScore = match.score_a !== null || match.score_b !== null
    const neutrals = match.redator_team_name || match.mesario_team_name ? `Redator: ${match.redator_team_name ?? '—'} · Mesário: ${match.mesario_team_name ?? '—'}` : null
    const title = [`${match.modality_name} · ${STAGE_NAMES[match.stage] ?? match.stage}`, timeRange(item), neutrals].filter(Boolean).join('\n')

    return (
        <div className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-md border border-leu-gray-200 bg-white" title={title}>
            <div className="flex items-center gap-1 px-1.5 pt-0.5 text-[11px] leading-4 text-leu-gray-700">
                <Code code={match.modality_code} title={match.modality_name} />
                <span className="truncate">{STAGE_NAMES[match.stage] ?? match.stage}</span>
                {match.status === 'live' ? <span className="font-semibold uppercase text-leu-red">Ao vivo</span> : null}
                {match.walkover ? <span className="font-semibold uppercase">W.O.</span> : null}
                <Neutrals redator={match.redator_team_name} mesario={match.mesario_team_name} className="ml-auto" />
                <span className={`${match.redator_team_name || match.mesario_team_name ? '' : 'ml-auto'} shrink-0 tabular-nums`}>{formatTime(item.at)}</span>
            </div>
            <div className="flex min-h-0 flex-1 items-center gap-1 px-1.5">
                <TeamSide name={match.team_a_name} isWinner={aWins} align="left" />
                {hasScore ? <Score value={match.score_a} isWinner={aWins} /> : null}
                <span className="shrink-0 text-[11px] font-semibold text-leu-gray-700">x</span>
                {hasScore ? <Score value={match.score_b} isWinner={bWins} /> : null}
                <TeamSide name={match.team_b_name} isWinner={bWins} align="right" />
            </div>
        </div>
    )
}

/** An event of atletismo or natação: modality, name and time; two lines when there is room. */
function EventCard({ item, event }: { item: ScheduleItem; event: ScheduledEvent }) {
    const title = `${event.modality_name} · ${event.name}\n${timeRange(item)}${event.finished ? '\nEncerrada' : ''}`
    const roomy = item.minutes >= 30
    return (
        <div className={`flex min-h-0 flex-1 overflow-hidden rounded-md border border-leu-gray-200 bg-leu-gray-100 px-1.5 text-[11px] leading-4 ${roomy ? 'flex-col justify-center' : 'items-center gap-1'}`} title={title}>
            <span className="flex min-w-0 items-center gap-1">
                <Code code={event.modality_code} title={event.modality_name} />
                <span className="truncate font-semibold text-leu-black">{event.name}</span>
            </span>
            <span className={`shrink-0 tabular-nums text-leu-gray-700 ${roomy ? '' : 'ml-auto'}`}>
                {roomy ? timeRange(item) : formatTime(item.at)}{event.finished && roomy ? ' · encerrada' : ''}
            </span>
        </div>
    )
}

const stickyColumn = 'sticky left-0 z-20 bg-white'

export default function ScheduleGrid({ day, columns }: { day: Day; columns: Column[] }) {
    const header = buildHeader(columns)
    const firstTimeRow = header.rows + 1

    return (
        <section className="space-y-1.5">
            <h3 className="text-lg">{formatDay(day.date)}</h3>

            <div className={TABLE_FRAME}>
                <div
                    className="grid"
                    style={{
                        gridTemplateColumns: `3.25rem repeat(${columns.length}, minmax(9.5rem, 1fr))`,
                        // One extra row at the bottom holds the closing line and its label.
                        gridTemplateRows: `repeat(${header.rows}, auto) repeat(${day.rows}, ${ROW_HEIGHT_REM}rem) auto`,
                    }}
                >
                    {/* Top-left corner above the time axis */}
                    <div className={`${stickyColumn} border-b border-leu-gray-200`} style={{ gridColumn: 1, gridRow: `1 / span ${header.rows}` }} />

                    {/* Nested title rows: a parent venue over its children, one column per leaf venue. */}
                    {header.cells.map((cell) => (
                        <div
                            key={cell.key}
                            className={`flex items-center justify-center border-b border-l border-leu-gray-200 px-1.5 py-0.5 text-center text-leu-black ${
                                cell.parent ? 'bg-leu-gray-100 text-xs font-bold' : 'text-[13px] font-semibold'
                            }`}
                            style={{ gridColumn: `${cell.col + 2} / span ${cell.cols}`, gridRow: `${cell.row + 1} / span ${cell.rows}` }}
                            title={cell.venue.path}
                        >
                            <span className="truncate">{cell.label}</span>
                        </div>
                    ))}

                    {/* Time axis and horizontal guides: every start and every end */}
                    {day.lines.map((line, index) => {
                        const next = day.lines[index + 1]
                        const span = next ? next.row - line.row : 1
                        const border = line.kind === 'start' ? 'border-t border-leu-gray-200' : 'border-t border-dashed border-leu-gray-200'
                        return (
                            <div key={line.row} className="contents">
                                <div
                                    className={`${stickyColumn} ${border} px-1.5 text-[11px] leading-4 tabular-nums ${line.kind === 'start' ? 'text-leu-gray-700' : 'text-leu-gray-700/80'} ${next ? '' : 'pb-1'}`}
                                    style={{ gridColumn: 1, gridRow: `${firstTimeRow + line.row} / span ${span}` }}
                                >
                                    {line.hideLabel ? null : formatTime(line.time)}
                                </div>
                                <div className={border} style={{ gridColumn: `2 / span ${columns.length}`, gridRow: `${firstTimeRow + line.row} / span ${span}` }} />
                            </div>
                        )
                    })}

                    {/* Vertical guides between venues */}
                    {columns.map((_, index) => (
                        <div
                            key={index}
                            className="border-l border-leu-gray-200"
                            style={{ gridColumn: index + 2, gridRow: `${firstTimeRow} / span ${day.rows + 1}` }}
                        />
                    ))}

                    {/* Matches */}
                    {day.cells.map((cell) => (
                        <div
                            key={cell.key}
                            className={`z-10 flex min-h-0 flex-col gap-0.5 p-0.5 ${cell.conflict ? 'rounded-md outline-2 outline-leu-red' : ''}`}
                            style={{
                                gridColumn: `${cell.colStart + 2} / span ${cell.colEnd - cell.colStart + 1}`,
                                gridRow: `${firstTimeRow + cell.row} / span ${cell.rows}`,
                            }}
                        >
                            {cell.conflict ? <span className="sr-only">Conflito: mais de uma atividade no mesmo local e horário.</span> : null}
                            {cell.items.map((item) => (item.kind === 'match'
                                ? <MatchCard key={item.key} item={item} match={item.match} />
                                : <EventCard key={item.key} item={item} event={item.event} />))}
                        </div>
                    ))}
                </div>
            </div>
        </section>
    )
}
