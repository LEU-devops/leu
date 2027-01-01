import { EYEBROW, WARNING_BOX } from '../../../../components/copas/estilos'
import TeamLogo from '../../../../components/bracket/TeamLogo'
import { isComplete } from '../../../../components/bracket/slots'
import { dayLabel } from '../../../../components/schedule/time'
import { isEventsModality, type Cup } from '../../../../types/competition'
import { chosen, reviewNotes, type ChosenModality } from './draft'
import type { StepProps } from './EditionSetupPage'

function bracketStatus(modality: ChosenModality): string {
    if (isEventsModality(modality.type)) return 'Provas'
    return isComplete(modality.slots) ? 'Chave montada' : 'Chave pendente'
}

export default function ReviewStep({ draft, catalogs, setup, editing, cups }: StepProps & { cups: Cup[] }) {
    const { teams, modalities } = chosen(draft, catalogs)
    const notes = reviewNotes(draft, catalogs, setup)
    const cupName = cups.find((cup) => cup.id === draft.cupId)?.name ?? ''

    return (
        <div className="space-y-4">
            <div>
                <p className="m-0 font-display text-2xl">{draft.name.trim() || cupName} {draft.year}</p>
                <p className="mt-1 text-sm text-leu-gray-700">
                    {draft.name.trim() ? `${cupName} · ` : ''}{teams.length} entidades · {modalities.length} modalidades{!editing && draft.makeCurrent ? ' · passa a ser a edição atual' : ''}
                </p>
            </div>

            {notes.length > 0 ? (
                <ul className={`${WARNING_BOX} list-disc space-y-1 pl-8`}>
                    {notes.map((note) => <li key={note}>{note}</li>)}
                </ul>
            ) : null}

            <div className="space-y-2">
                <h4 className={EYEBROW}>Entidades</h4>
                <ul className="flex flex-wrap gap-x-5 gap-y-2">
                    {teams.map((team) => (
                        <li key={team.id} className="flex items-center gap-2 text-sm font-semibold"><TeamLogo name={team.name} className="h-6 w-6" />{team.name}</li>
                    ))}
                </ul>
            </div>

            <div className="space-y-1">
                <h4 className={EYEBROW}>Horários</h4>
                <p className="text-sm">
                    {Object.keys(draft.days).length === 0
                        ? <span className="text-leu-gray-700">Nenhum horário padrão.</span>
                        : Object.keys(draft.days).sort().map((day) => `${dayLabel(day)}: ${draft.days[day].join(', ') || '—'}`).join(' · ')}
                </p>
            </div>

            <div className="space-y-2">
                <h4 className={EYEBROW}>Modalidades</h4>
                <ul className="divide-y divide-leu-gray-200 border-y border-leu-gray-200">
                    {modalities.map((modality) => (
                        <li key={modality.code} className="flex flex-col gap-x-4 gap-y-0.5 py-2.5 text-sm sm:flex-row sm:items-baseline">
                            <span className="font-semibold sm:w-56 sm:shrink-0">{modality.name}</span>
                            <span className="min-w-0 flex-1 text-leu-gray-700">{modality.teams.map((team) => team.name).join(', ') || 'Nenhum inscrito'}</span>
                            <span className="shrink-0 text-leu-gray-700">{bracketStatus(modality)}</span>
                        </li>
                    ))}
                </ul>
            </div>
        </div>
    )
}
