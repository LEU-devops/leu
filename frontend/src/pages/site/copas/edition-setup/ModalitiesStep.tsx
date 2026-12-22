import { EYEBROW, SECONDARY_BUTTON, SMALL_BUTTON, SMALL_DANGER } from '../../../../components/copas/estilos'
import TeamChip from '../../../../components/copas/TeamChip'
import { editionLabel } from '../../../../contexts/edition'
import type { EditionSetup } from '../../../../types/competition'
import { chosen, type EditionDraft } from './draft'
import type { StepProps } from './EditionSetupPage'

/** `source` is the edition a new one started from, whose registrations can be copied. */
export default function ModalitiesStep({ draft, update, catalogs, setup, source }: StepProps & { source: EditionSetup | null }) {
    const { teams, modalities } = chosen(draft, catalogs)
    const excluded = catalogs.modalities.filter(({ code }) => !draft.modalities[code]?.included)
    const copyable = source?.modalities.some((modality) => modality.team_ids.length > 0) ? source : null

    function change(code: string, changes: Partial<EditionDraft['modalities'][string]>) {
        update((current) => ({ ...current, touched: true, modalities: { ...current.modalities, [code]: { ...current.modalities[code], ...changes } } }))
    }

    function copyRegistrations(from: EditionSetup) {
        update((current) => ({
            ...current,
            touched: true,
            modalities: Object.fromEntries(Object.entries(current.modalities).map(([code, modality]) => {
                const teamIds = from.modalities.find((row) => row.code === code)?.team_ids ?? []
                // Only fills modalities nobody registered for yet, so nothing typed here is lost.
                return [code, modality.teamIds.length > 0 ? modality : { ...modality, teamIds }]
            })),
        }))
    }

    return (
        <div className="space-y-5">
            <p className="max-w-[80ch] text-[15px] text-leu-gray-700">
                Marque em cada modalidade as entidades inscritas. O número de inscritos define a tabela de pontos e o tamanho da chave.
            </p>
            {copyable ? (
                <button type="button" onClick={() => copyRegistrations(copyable)} className={SECONDARY_BUTTON}>
                    Copiar inscritos da {editionLabel(copyable.edition)}
                </button>
            ) : null}

            <ul className="divide-y divide-leu-gray-200 border-y border-leu-gray-200">
                {modalities.map((modality) => {
                    const rules = setup?.modalities.find((row) => row.code === modality.code)
                    const ids = modality.teams.map((team) => team.id)
                    const keep = rules?.locked_team_ids ?? []
                    return (
                        <li key={modality.code} className="space-y-2.5 py-4">
                            <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                                <h4 className="m-0 text-base font-semibold">
                                    <span className="mr-2 text-xs font-bold tracking-wider text-leu-gray-700">{modality.code}</span>
                                    {modality.name}
                                </h4>
                                <span className="text-sm text-leu-gray-700">{ids.length} {ids.length === 1 ? 'inscrito' : 'inscritos'}</span>
                                {rules?.locked ? (
                                    <span className="text-xs text-leu-gray-700">Já tem resultado: os inscritos não mudam mais.</span>
                                ) : (
                                    <span className="ml-auto flex flex-wrap">
                                        <button type="button" onClick={() => change(modality.code, { teamIds: teams.map((team) => team.id) })} className={SMALL_BUTTON}>Todos</button>
                                        <button type="button" onClick={() => change(modality.code, { teamIds: keep })} className={SMALL_BUTTON}>Nenhum</button>
                                        {rules && !rules.removable ? null : (
                                            <button type="button" onClick={() => change(modality.code, { included: false })} className={SMALL_DANGER} aria-label={`Tirar ${modality.name} da edição`}>
                                                Tirar da edição
                                            </button>
                                        )}
                                    </span>
                                )}
                            </div>
                            <div className="flex flex-wrap gap-2" role="group" aria-label={`Inscritos em ${modality.name}`}>
                                {teams.map((team) => {
                                    const active = ids.includes(team.id)
                                    const fixed = keep.includes(team.id)
                                    return (
                                        <TeamChip
                                            key={team.id}
                                            name={team.name}
                                            active={active}
                                            disabled={rules?.locked || fixed}
                                            title={fixed ? 'Já tem resultado ou atletas nesta modalidade' : undefined}
                                            onToggle={() => change(modality.code, { teamIds: active ? ids.filter((id) => id !== team.id) : [...ids, team.id] })}
                                        />
                                    )
                                })}
                            </div>
                        </li>
                    )
                })}
            </ul>

            {excluded.length > 0 ? (
                <div className="space-y-2">
                    <h4 className={EYEBROW}>Fora desta edição</h4>
                    <ul className="flex flex-wrap gap-2">
                        {excluded.map((modality) => (
                            <li key={modality.code}>
                                <button
                                    type="button"
                                    onClick={() => change(modality.code, { included: true })}
                                    aria-label={`Incluir ${modality.name}`}
                                    className="min-h-(--tap-min) cursor-pointer rounded-full border border-dashed border-leu-gray-400 px-4 text-sm font-semibold text-leu-gray-700 transition hover:border-leu-black hover:text-leu-black"
                                >
                                    + {modality.name}
                                </button>
                            </li>
                        ))}
                    </ul>
                </div>
            ) : null}
        </div>
    )
}
