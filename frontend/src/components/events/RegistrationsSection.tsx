import { PANEL_TITLE } from '../copas/estilos'
import TeamChip from '../copas/TeamChip'
import type { Editar } from '../../hooks/useEdicaoOtimista'
import type { EventsView } from '../../services/competition'
import type { ModalityRef } from '../../types/competition'
import type { Team } from '../../types/competition'
import TeamLogo from '../bracket/TeamLogo'
import { inscrever } from './edicoes'

interface Props {
    modality: ModalityRef
    /** Teams registered in the modality. */
    registered: Team[]
    /** Every team of the competition, to register from. */
    allTeams: Team[]
    canEdit: boolean
    editar: Editar<EventsView>
}

/**
 * Who takes part in the modality. Registration is per modality, not per event: the registered
 * teams are the options of every event, and their number picks the points table of the overall standings.
 */
export default function RegistrationsSection({ modality, registered, allTeams, canEdit, editar }: Props) {
    const registeredIds = new Set(registered.map((t) => t.id))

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

            {teams.length === 0 ? (
                <p className="text-sm text-leu-gray-700">{canEdit ? 'Nenhum time cadastrado na competição.' : 'Nenhum time inscrito.'}</p>
            ) : (
                <ul className="flex flex-wrap gap-2">
                    {teams.map((team) => {
                        const isRegistered = registeredIds.has(team.id)
                        return (
                            <li key={team.id}>
                                {canEdit ? (
                                    <TeamChip name={team.name} active={isRegistered} onToggle={() => editar(inscrever(modality, team, !isRegistered, allTeams))} />
                                ) : (
                                    <span className="flex items-center gap-2 rounded-full border border-leu-gray-400 bg-white px-3.5 py-2 text-sm font-semibold text-leu-black">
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
