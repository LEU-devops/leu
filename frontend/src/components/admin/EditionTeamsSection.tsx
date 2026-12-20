import { useEffect, useState } from 'react'
import { ERROR_BOX, INPUT_CLASS, PANEL, SMALL_BUTTON, SMALL_DANGER, SMALL_PRIMARY } from '../copas/estilos'
import { Carregando } from '../ui'
import OrganizationLogo from '../OrganizationLogo'
import Select from '../Select'
import { addTeam, getOrganizations, getTeams, removeTeam, renameTeam } from '../../services/competition'
import type { Team } from '../../types/competition'
import type { OrganizationHierarchy } from '../../types/organizations'


function errorMessage(error: unknown): string {
    const text = error instanceof Error ? error.message : ''
    if (text.includes('status: 403')) return 'Você não tem permissão para gerenciar os times.'
    const message = text.match(/"message":"([^"]+)"/)?.[1] ?? ''
    if (/already called/.test(message)) return 'Outro time já usa esse nome nesta edição.'
    if (/already plays in/.test(message)) return 'Este time já está em chave, inscrição ou prova desta edição e não pode sair dela.'
    if (/participations or results/.test(message)) return 'Este time já tem participações ou resultados nesta edição e não pode sair dela.'
    return 'Não foi possível salvar.'
}

/**
 * The teams of an edition: the entities that play it and the name each one shows there. A new
 * edition starts with the teams of the cup's last edition. Mounted with `key={editionId}`.
 */
export default function EditionTeamsSection({ editionId }: { editionId: number }) {
    const [teams, setTeams] = useState<Team[] | null>(null)
    const [organizations, setOrganizations] = useState<OrganizationHierarchy[]>([])
    const [renaming, setRenaming] = useState<{ id: number, name: string } | null>(null)
    const [busy, setBusy] = useState(false)
    const [error, setError] = useState<string | null>(null)

    useEffect(() => {
        Promise.all([getTeams(editionId), getOrganizations()])
            .then(([teamList, organizationList]) => {
                setTeams(teamList)
                setOrganizations(organizationList)
            })
            .catch(() => setError('Não foi possível carregar os times.'))
    }, [editionId])

    const organizationOf = new Map(organizations.map((organization) => [organization.id, organization]))
    const available = organizations.filter((organization) => !teams?.some((team) => team.id === organization.id))

    async function run(action: () => Promise<void>) {
        setBusy(true)
        setError(null)
        try {
            await action()
            return true
        } catch (err) {
            setError(errorMessage(err))
            return false
        } finally {
            setBusy(false)
        }
    }

    const sortByName = (list: Team[]) => [...list].sort((a, b) => a.name.localeCompare(b.name, 'pt-BR'))

    return (
        <section className={PANEL}>
            <div className="mb-4">
                <h3>Times da edição</h3>
                <p className="mt-1.5 max-w-[80ch] text-[15px] text-leu-gray-700">
                    Entidades que disputam esta edição e o nome com que aparecem nela (chaveamentos, provas e pontuação). Só sai da edição o time que ainda não jogou nem tem resultado nela.
                </p>
            </div>

            {available.length > 0 ? (
                <div className="w-72">
                    <Select
                        value=""
                        placeholder="Adicionar entidade..."
                        options={available.map((organization) => ({ value: organization.id, label: `${organization.short_name} (${organization.name})` }))}
                        onChange={(organizationId) => void run(async () => {
                            const team = await addTeam(editionId, organizationId)
                            setTeams((list) => sortByName([...(list ?? []), team]))
                        })}
                    />
                </div>
            ) : null}

            {error ? <p className={`mt-4 ${ERROR_BOX}`}>{error}</p> : null}

            <div className="mt-5">
                {teams === null && !error ? <Carregando /> : null}
                {teams?.length === 0 ? <p className="text-sm text-leu-gray-700">Nenhum time nesta edição.</p> : null}
                <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2 leu-md:grid-cols-3">
                    {teams?.map((team) => {
                        const organization = organizationOf.get(team.id)
                        return (
                            <li key={team.id} className="flex items-center gap-3 rounded-card-sm border border-leu-gray-200 bg-white px-3 py-2">
                                {organization ? <OrganizationLogo organization={organization} className="h-9 w-9" /> : null}
                                {renaming?.id === team.id ? (
                                    <form
                                        className="flex min-w-0 flex-1 gap-1"
                                        onSubmit={(event) => {
                                            event.preventDefault()
                                            void run(async () => {
                                                const updated = await renameTeam(editionId, team.id, renaming.name.trim())
                                                setTeams((list) => sortByName((list ?? []).map((row) => (row.id === team.id ? updated : row))))
                                                setRenaming(null)
                                            })
                                        }}
                                    >
                                        <input autoFocus value={renaming.name} onChange={(e) => setRenaming({ ...renaming, name: e.target.value })} maxLength={40} className={`${INPUT_CLASS} min-w-0 flex-1`} />
                                        <button type="submit" disabled={busy || !renaming.name.trim()} className={SMALL_PRIMARY}>OK</button>
                                        <button type="button" onClick={() => setRenaming(null)} className={SMALL_BUTTON}>×</button>
                                    </form>
                                ) : (
                                    <>
                                        <span className="min-w-0 flex-1">
                                            <span className="block truncate text-sm font-semibold text-leu-black">{team.name}</span>
                                            <span className="block truncate text-xs text-leu-gray-700">{team.organization_name}</span>
                                        </span>
                                        <button type="button" onClick={() => setRenaming({ id: team.id, name: team.name })} className={SMALL_BUTTON}>
                                            Renomear
                                        </button>
                                        <button
                                            type="button"
                                            disabled={busy}
                                            onClick={() => void run(async () => {
                                                await removeTeam(editionId, team.id)
                                                setTeams((list) => (list ?? []).filter((row) => row.id !== team.id))
                                            })}
                                            aria-label={`Tirar ${team.name} da edição`}
                                            className={SMALL_DANGER}
                                        >
                                            ×
                                        </button>
                                    </>
                                )}
                            </li>
                        )
                    })}
                </ul>
            </div>
        </section>
    )
}
