import { INPUT_CLASS } from '../../../../components/copas/estilos'
import OrganizationLogo from '../../../../components/OrganizationLogo'
import type { StepProps } from './EditionSetupPage'

export default function TeamsStep({ draft, update, catalogs, setup }: StepProps) {
    const count = catalogs.organizations.filter(({ id }) => draft.teams[id]?.included).length

    function change(id: number, changes: Partial<{ included: boolean, name: string }>) {
        update((current) => ({ ...current, touched: true, teams: { ...current.teams, [id]: { ...current.teams[id], ...changes } } }))
    }

    return (
        <div className="space-y-4">
            <p className="text-sm text-leu-gray-700">{count} de {catalogs.organizations.length} entidades participam.</p>
            <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2 leu-md:grid-cols-3">
                {catalogs.organizations.map((organization) => {
                    const team = draft.teams[organization.id]
                    const locked = setup?.teams.some((row) => row.organization_id === organization.id && row.locked) ?? false
                    return (
                        <li key={organization.id} className={`rounded-card-sm border px-3 py-2.5 ${team.included ? 'border-leu-gray-400 bg-white' : 'border-leu-gray-200 bg-leu-gray-100'}`}>
                            <label className={`flex items-center gap-3 ${locked ? '' : 'cursor-pointer'}`}>
                                <input
                                    type="checkbox"
                                    checked={team.included}
                                    disabled={locked}
                                    onChange={(e) => change(organization.id, { included: e.target.checked })}
                                    className="h-4 w-4 shrink-0 accent-leu-red"
                                />
                                <OrganizationLogo organization={organization} className={`h-9 w-9 ${team.included ? '' : 'opacity-60 grayscale'}`} />
                                <span className="min-w-0 flex-1">
                                    <span className="block truncate text-sm font-semibold text-leu-black">{organization.short_name}</span>
                                    <span className="block truncate text-xs text-leu-gray-700" title={organization.name}>{organization.name}</span>
                                </span>
                            </label>
                            {team.included ? (
                                <label className="mt-2 flex items-center gap-2 pl-7 text-xs text-leu-gray-700">
                                    <span className="shrink-0">Nome na copa</span>
                                    <input
                                        value={team.name}
                                        maxLength={40}
                                        onChange={(e) => change(organization.id, { name: e.target.value })}
                                        className={`${INPUT_CLASS} w-full min-w-0 flex-1`}
                                    />
                                </label>
                            ) : null}
                            {locked ? <p className="mt-2 pl-7 text-xs text-leu-gray-700">Já tem jogo, atletas ou resultado nesta edição e não pode sair.</p> : null}
                        </li>
                    )
                })}
            </ul>
        </div>
    )
}
