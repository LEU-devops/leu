import { useState, type ReactNode } from 'react'
import { EMPTY_BOX, ERROR_BOX, PRIMARY_BUTTON } from '../copas/estilos'
import { createBracket } from '../../services/competition'
import type { ModalityRef } from '../../types/competition'
import { useGerenciaCopas } from '../../auth/useAuth'
import {
    bracketSize,
    byeMatchIndices,
    matchesPerRound,
    MAX_BRACKET_TEAMS,
    MIN_BRACKET_TEAMS,
    stageLabel,
    type BracketMatch,
    type Team,
} from '../../types/competition'
import Select from '../Select'
import BracketLayout, { type BracketRound } from './BracketLayout'
import TeamLogo from './TeamLogo'

function TeamSelect({ value, teams, taken, onChange }: { value: string; teams: Team[]; taken: Set<string>; onChange: (name: string) => void }) {
    const options = teams.map((team) => ({
        value: team.name,
        label: team.name,
        icon: <TeamLogo name={team.name} />,
        disabled: team.name !== value && taken.has(team.name),
    }))

    return (
        <div className="p-1.5">
            <Select value={value} options={options} onChange={onChange} className="border-transparent bg-transparent py-1.5 hover:bg-leu-gray-100" />
        </div>
    )
}

function PlaceholderRow() {
    return (
        <div className="flex items-center gap-2 px-3 py-2 text-sm italic text-leu-gray-700">
            <span className="h-7 w-7 shrink-0 rounded-full border border-dashed border-leu-gray-400" />
            A definir
        </div>
    )
}

/** A match card: each row is either the first-round slot index to select, or null for "A definir". */
function BuilderCard({ rows, editable }: { rows: ReactNode[]; editable: boolean }) {
    return (
        <div className={`w-56 overflow-hidden rounded-xl border ${editable ? 'border-leu-gray-400 bg-white' : 'border-leu-gray-200 bg-white'}`}>
            {rows.map((row, index) => (
                <div key={index} className={index > 0 ? 'border-t border-leu-gray-200' : ''}>
                    {row}
                </div>
            ))}
        </div>
    )
}

function errorMessage(error: unknown): string {
    const text = error instanceof Error ? error.message : ''
    if (text.includes('status: 403')) return 'Você não tem permissão para criar chaveamentos.'
    if (text.includes('status: 409')) return 'Esta modalidade já tem um chaveamento.'
    const match = text.match(/"message":"([^"]+)"/)
    return match ? match[1] : 'Não foi possível criar o chaveamento. Tente novamente.'
}

interface Props {
    modality: ModalityRef
    teams: Team[]
    onCreated: (matches: BracketMatch[]) => void
}


export default function BracketBuilder({ modality, teams, onCreated }: Props) {
    const [teamCount, setTeamCount] = useState(8)
    // First-round slots, top to bottom. Slot 2k+1 of a bye match is never used.
    const [slots, setSlots] = useState<string[]>(() => Array(8).fill(''))
    const [error, setError] = useState<string | null>(null)
    const [isSubmitting, setIsSubmitting] = useState(false)
    const canEdit = useGerenciaCopas()

    if (!canEdit)
        return <p className={EMPTY_BOX}>O chaveamento desta modalidade ainda não foi definido.</p>

    const size = bracketSize(teamCount)
    const byes = size - teamCount
    const roundSizes = matchesPerRound(size)
    const byeMatches = byeMatchIndices(size, byes)

    const isUsedSlot = (slot: number) => !(slot % 2 === 1 && byeMatches.has((slot - 1) / 2))
    const taken = new Set(slots.filter(Boolean))
    const isComplete = slots.every((name, slot) => !isUsedSlot(slot) || name)

    function changeTeamCount(count: number) {
        setTeamCount(count)
        setSlots(Array(bracketSize(count)).fill(''))
        setError(null)
    }

    function changeSlot(slot: number, name: string) {
        setSlots((prev) => prev.map((current, i) => (i === slot ? name : current)))
    }

    async function handleSubmit() {
        setError(null)
        setIsSubmitting(true)
        try {
            const idOf = (name: string) => teams.find((team) => team.name === name)?.id ?? null
            onCreated(await createBracket(modality, slots.map((name, slot) => (isUsedSlot(slot) ? idOf(name) : null))))
        } catch (submitError) {
            setError(errorMessage(submitError))
        } finally {
            setIsSubmitting(false)
        }
    }

    const selectFor = (slot: number) => (
        <TeamSelect value={slots[slot]} teams={teams} taken={taken} onChange={(name) => changeSlot(slot, name)} />
    )

    const rounds: BracketRound[] = roundSizes.map((matchCount, roundIndex) => ({
        label: stageLabel(roundSizes.length - 1 - roundIndex),
        cells: Array.from({ length: matchCount }, (_, position) => {
            // First round: byes leave the position empty, other matches get two selects.
            if (roundIndex === 0) {
                if (byeMatches.has(position)) return null
                return <BuilderCard key={position} editable rows={[selectFor(2 * position), selectFor(2 * position + 1)]} />
            }

            // Second round: a side fed by a bye is selected here, in slot 2k of that bye match k.
            if (roundIndex === 1) {
                const feeders = [2 * position, 2 * position + 1]
                const rows = feeders.map((match) => (byeMatches.has(match) ? selectFor(2 * match) : <PlaceholderRow />))
                const editable = feeders.some((match) => byeMatches.has(match))
                return <BuilderCard key={position} editable={editable} rows={rows} />
            }

            return <BuilderCard key={position} editable={false} rows={[<PlaceholderRow />, <PlaceholderRow />]} />
        }),
    }))

    return (
        <div className="space-y-5">
            <div className="flex flex-wrap items-end gap-4">
                <div className="w-44 space-y-1">
                    <span className="block text-sm font-medium text-leu-black">Quantidade de times</span>
                    <Select
                        value={teamCount}
                        onChange={changeTeamCount}
                        options={Array.from({ length: MAX_BRACKET_TEAMS - MIN_BRACKET_TEAMS + 1 }, (_, i) => {
                            const n = i + MIN_BRACKET_TEAMS
                            return { value: n, label: `${n} times` }
                        })}
                    />
                </div>

                <button
                    type="button"
                    className={PRIMARY_BUTTON}
                    disabled={!isComplete || isSubmitting}
                    onClick={handleSubmit}
                >
                    {isSubmitting ? 'Criando...' : 'Criar chaveamento'}
                </button>

                <p className="text-sm text-leu-gray-700">
                    {byes > 0
                        ? `${byes} ${byes === 1 ? 'time entra' : 'times entram'} direto em ${stageLabel(roundSizes.length - 2)}.`
                        : 'Todos os times jogam a primeira fase.'}
                </p>
            </div>

            {teams.length === 0 ? (
                <p className="rounded-card-sm border border-leu-gray-200 bg-leu-gray-100 px-4 py-3 text-sm text-leu-gray-700">Esta edição ainda não tem times. Adicione as entidades participantes em Gerenciar → Times da edição.</p>
            ) : null}
            {error ? <p className={ERROR_BOX}>{error}</p> : null}

            <BracketLayout rounds={rounds} />
        </div>
    )
}
