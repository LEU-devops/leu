import { useState } from 'react'
import { ERROR_BOX, PANEL_TITLE } from '../copas/estilos'
import { setRegistrations, type EventsView } from '../../services/competition'
import type { ModalityRef } from '../../types/competition'
import type { Team } from '../../types/competition'
import TeamLogo from '../bracket/TeamLogo'
import { errorMessage } from './shared'

interface Props {
    modality: ModalityRef
    /** Teams registered in the modality. */
    registered: Team[]
    /** Every team of the competition, to register from. */
    allTeams: Team[]
    canEdit: boolean
    onChange: (view: EventsView) => void
}

/**
 * Who takes part in the modality. Registration is per modality, not per event: the registered
 * teams are the options of every event, and their number picks the points table of the overall standings.
 */
export default function RegistrationsSection({ modality, registered, allTeams, canEdit, onChange }: Props) {
    const [error, setError] = useState<string | null>(null)
    const [busyId, setBusyId] = useState<number | null>(null)
    const registeredIds = new Set(registered.map((t) => t.id))

    async function toggle(team: Team) {
        const next = registeredIds.has(team.id) ? registered.filter((t) => t.id !== team.id) : [...registered, team]
        setError(null)
        setBusyId(team.id)
        try {
            onChange(await setRegistrations(modality, next.map((t) => t.id)))
        } catch (saveError) {
            setError(errorMessage(saveError, 'Não foi possível alterar as inscrições.'))
        } finally {
            setBusyId(null)
        }
    }

    const teams = canEdit ? allTeams : registered

    return (
        <section className="space-y-3">
            <div>
                <h4 className={PANEL_TITLE}>Inscrições</h4>
                <p className="text-sm text-leu-gray-700">
                    {canEdit
                        ? 'Clique em um time para inscrever ou retirar. Os inscritos são as opções de cada prova; o número de inscritos define a tabela de pontos da colocação final na geral.'
                        : 'Times inscritos na modalidade. O número de inscritos define a tabela de pontos da colocação final na geral.'}
                </p>
            </div>

            {error ? <p className={ERROR_BOX}>{error}</p> : null}

            {teams.length === 0 ? (
                <p className="text-sm text-leu-gray-700">{canEdit ? 'Nenhum time cadastrado na competição.' : 'Nenhum time inscrito.'}</p>
            ) : (
                <ul className="flex flex-wrap gap-2">
                    {teams.map((team) => {
                        const isRegistered = registeredIds.has(team.id)
                        const isBusy = busyId === team.id
                        const chip = `flex items-center gap-2 rounded-full border px-3.5 py-2 text-sm font-semibold transition ${
                            isRegistered ? 'border-leu-gray-400 bg-white text-leu-black' : 'border-leu-gray-200 bg-leu-gray-100 text-leu-gray-700'
                        }`
                        return (
                            <li key={team.id}>
                                {canEdit ? (
                                    <button
                                        type="button"
                                        role="switch"
                                        aria-checked={isRegistered}
                                        disabled={isBusy}
                                        onClick={() => toggle(team)}
                                        className={`${chip} cursor-pointer hover:border-leu-black disabled:cursor-not-allowed disabled:opacity-50`}
                                    >
                                        <TeamLogo name={team.name} className={`h-5 w-5 ${isRegistered ? '' : 'opacity-50 grayscale'}`} />
                                        <span>{team.name}</span>
                                        <span className={`text-xs ${isRegistered ? 'text-leu-red' : 'text-leu-gray-700/80'}`}>{isBusy ? '…' : isRegistered ? '✓' : '+'}</span>
                                    </button>
                                ) : (
                                    <span className={chip}>
                                        <TeamLogo name={team.name} className="h-5 w-5" />
                                        <span>{team.name}</span>
                                    </span>
                                )}
                            </li>
                        )
                    })}
                </ul>
            )}
        </section>
    )
}
