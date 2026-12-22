import type { ReactNode } from 'react'
import { matchesPerRound, stageLabel, type Team } from '../../types/competition'
import Select from '../Select'
import BracketLayout, { type BracketRound } from './BracketLayout'
import { placeTeam, type DraftSlot } from './slots'
import TeamLogo from './TeamLogo'

type BuilderTeam = Pick<Team, 'id' | 'name'>

function TeamRow({ name }: { name: string | null }) {
    return (
        <div className={`flex h-8 items-center gap-1.5 px-2 text-[13px] ${name ? 'text-leu-black' : 'text-leu-gray-700 italic'}`}>
            {name ? <TeamLogo name={name} className="h-5 w-5" /> : <span className="h-5 w-5 shrink-0 rounded-full border border-dashed border-leu-gray-400" />}
            {name ?? 'A definir'}
        </div>
    )
}

function BuilderCard({ rows, editable }: { rows: ReactNode[]; editable: boolean }) {
    return (
        <div className={`w-48 overflow-hidden rounded-lg border bg-white ${editable ? 'border-leu-gray-400' : 'border-leu-gray-200'}`}>
            {rows.map((row, index) => (
                <div key={index} className={index > 0 ? 'border-t border-leu-gray-200' : ''}>
                    {row}
                </div>
            ))}
        </div>
    )
}

interface Props {
    /** The teams registered in the modality: exactly the ones the bracket places. */
    teams: BuilderTeam[]
    slots: DraftSlot[]
    onChange: (slots: DraftSlot[]) => void
    /** Only shows the teams. */
    readOnly?: boolean
}

/** Places the registered teams in the first round of a bracket. Picking a team that is already placed swaps the two. */
export default function BracketBuilder({ teams, slots, onChange, readOnly = false }: Props) {
    const roundSizes = matchesPerRound(slots.length)
    const byes = slots.filter((slot) => slot === 'bye').length
    const placed = new Set(slots)
    /** The only team of a first-round match that is a bye, or null when the match is played. */
    const byeSlot = (match: number) => (slots[2 * match + 1] === 'bye' ? 2 * match : slots[2 * match] === 'bye' ? 2 * match + 1 : null)

    const options = teams.map((team) => ({
        value: team.id,
        label: placed.has(team.id) ? `${team.name} (trocar)` : team.name,
        icon: <TeamLogo name={team.name} className="h-5 w-5" />,
    }))

    function slotRow(slot: number) {
        const value = slots[slot]
        const team = teams.find((row) => row.id === value)
        if (readOnly) return <TeamRow name={team?.name ?? null} />
        return (
            <div className="p-0.5">
                <Select
                    value={team?.id ?? ''}
                    options={options.map((option) => (option.value === team?.id ? { ...option, label: team.name } : option))}
                    onChange={(id) => onChange(placeTeam(slots, slot, id))}
                    className="min-h-7 border-transparent bg-transparent px-1.5 py-0 text-[13px] hover:bg-leu-gray-100"
                />
            </div>
        )
    }

    const rounds: BracketRound[] = roundSizes.map((matchCount, roundIndex) => ({
        label: stageLabel(roundSizes.length - 1 - roundIndex),
        cells: Array.from({ length: matchCount }, (_, position) => {
            if (roundIndex === 0) {
                if (byeSlot(position) !== null) return null
                return <BuilderCard key={position} editable={!readOnly} rows={[slotRow(2 * position), slotRow(2 * position + 1)]} />
            }
            // Second round: a side fed by a bye is picked here.
            const direct = roundIndex === 1 ? [byeSlot(2 * position), byeSlot(2 * position + 1)] : [null, null]
            return (
                <BuilderCard
                    key={position}
                    editable={!readOnly && direct.some((slot) => slot !== null)}
                    rows={direct.map((slot) => (slot === null ? <TeamRow name={null} /> : slotRow(slot)))}
                />
            )
        }),
    }))

    return (
        <div className="space-y-2">
            <p className="text-[13px] text-leu-gray-700">
                {byes > 0
                    ? `${teams.length} times: ${byes} ${byes === 1 ? 'entra' : 'entram'} direto na fase seguinte (${stageLabel(roundSizes.length - 2)}).`
                    : `${teams.length} times: todos jogam a primeira fase.`}
                {readOnly ? null : ' Escolher um time que já está na chave troca os dois de lugar.'}
            </p>
            <BracketLayout rounds={rounds} />
        </div>
    )
}
