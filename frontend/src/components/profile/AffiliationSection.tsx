import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import ConfirmDialog from '../ConfirmDialog'
import OrganizationLogo from '../OrganizationLogo'
import Select from '../Select'
import { getOrganizations } from '../../services/competition'
import { setMyAffiliation } from '../../services/organizations'
import type { OrganizationIdentity } from '../../types/organizations'
import type { PublicProfile } from '../../types/sports'
import { isCurrent } from '../../utils/periods'
import { roleLabel } from '../../utils/roles'

const LEU_NAME = 'LEU'

function errorMessage(error: unknown): string {
    const text = error instanceof Error ? error.message : ''
    if (text.includes('status: 409'))
        return 'Você tem um cargo na gestão de uma atlética. Peça à secretaria dela para alterar.'
    return 'Não foi possível salvar. Tente novamente.'
}

interface Props {
    profile: PublicProfile
    /** Called after a change so the page reloads the profile (badges, positions). */
    onChanged: () => void
}

/** The AAA the user is a student of: join one, switch to another or leave. */
export default function AffiliationSection({ profile, onChanged }: Props) {
    const [organizations, setOrganizations] = useState<OrganizationIdentity[]>([])
    const [selected, setSelected] = useState<number | ''>('')
    const [confirming, setConfirming] = useState<'join' | 'leave' | null>(null)
    const [saving, setSaving] = useState(false)
    const [error, setError] = useState<string | null>(null)

    useEffect(() => {
        getOrganizations()
            .then((list) => setOrganizations(list.filter((organization) => organization.name !== LEU_NAME)))
            .catch(() => setError('Não foi possível carregar as atléticas.'))
    }, [])

    // Current positions in AAAs: an "aluno" period or a management one (which also means belonging to it).
    const current = profile.positions.filter((position) => position.organization.name !== LEU_NAME && isCurrent(position))
    const management = current.find((position) => position.role !== 'aluno')
    const affiliation = management ?? current[0] ?? null
    const target = organizations.find((organization) => organization.id === selected) ?? null

    async function apply(organizationId: number | null) {
        setSaving(true)
        setError(null)
        try {
            await setMyAffiliation(organizationId)
            setSelected('')
            setConfirming(null)
            onChanged()
        } catch (saveError) {
            setError(errorMessage(saveError))
            setConfirming(null)
        } finally {
            setSaving(false)
        }
    }

    return (
        <section className="max-w-2xl space-y-4 rounded-3xl border border-white/10 bg-black/40 p-5">
            <div>
                <h2 className="text-lg font-semibold text-zinc-50">Minha atlética</h2>
                <p className="mt-1 text-sm text-zinc-400">A atlética do seu curso. Ela aparece no seu perfil público.</p>
            </div>

            {affiliation ? (
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/10 bg-white/5 p-3">
                    <Link to={`/entidades/${affiliation.organization.id}`} className="flex min-w-0 items-center gap-3">
                        <OrganizationLogo organization={affiliation.organization} className="h-10 w-10" />
                        <div className="min-w-0">
                            <p className="truncate font-medium text-zinc-50">{affiliation.organization.name}</p>
                            <p className="text-xs text-zinc-400">{roleLabel(affiliation)}</p>
                        </div>
                    </Link>
                    {!management ? (
                        <button
                            type="button"
                            onClick={() => setConfirming('leave')}
                            disabled={saving}
                            className="rounded-2xl border border-white/10 px-3 py-2 text-sm text-zinc-300 transition hover:border-red-700 hover:text-red-200 disabled:opacity-60"
                        >
                            Sair da atlética
                        </button>
                    ) : null}
                </div>
            ) : (
                <p className="text-sm text-zinc-400">Você ainda não está filiado(a) a nenhuma atlética.</p>
            )}

            {management ? (
                <p className="text-sm text-zinc-400">
                    Como você faz parte da gestão, mudanças na sua filiação são feitas pela secretaria da atlética.
                </p>
            ) : (
                <div className="flex flex-col gap-3 sm:flex-row">
                    <div className="min-w-0 flex-1">
                        <Select
                        value={selected}
                        onChange={setSelected}
                        placeholder={affiliation ? 'Trocar de atlética...' : 'Escolha sua atlética...'}
                        options={organizations.map((organization) => ({
                            value: organization.id,
                            label: organization.name,
                            icon: <OrganizationLogo organization={organization} className="h-5 w-5" />,
                            disabled: organization.id === affiliation?.organization.id,
                        }))}
                    />
                    </div>
                    <button
                        type="button"
                        onClick={() => setConfirming('join')}
                        disabled={saving || target === null}
                        className="rounded-xl bg-red-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-red-500 disabled:opacity-60"
                    >
                        {affiliation ? 'Trocar' : 'Filiar-se'}
                    </button>
                </div>
            )}

            {error ? <p className="rounded-2xl border border-red-900/60 bg-red-950/40 px-4 py-3 text-sm text-red-200">{error}</p> : null}

            {confirming === 'join' && target ? (
                <ConfirmDialog
                    title={affiliation ? 'Trocar de atlética' : 'Filiar-se à atlética'}
                    confirmLabel={affiliation ? 'Trocar' : 'Filiar-se'}
                    busy={saving}
                    onConfirm={() => apply(target.id)}
                    onCancel={() => setConfirming(null)}
                >
                    {affiliation
                        ? <>Você deixará a <strong>{affiliation.organization.name}</strong> e passará a ser aluno(a) da <strong>{target.name}</strong>.</>
                        : <>Você passará a ser aluno(a) da <strong>{target.name}</strong>.</>}
                </ConfirmDialog>
            ) : null}

            {confirming === 'leave' && affiliation ? (
                <ConfirmDialog
                    title="Sair da atlética"
                    confirmLabel="Sair"
                    danger
                    busy={saving}
                    onConfirm={() => apply(null)}
                    onCancel={() => setConfirming(null)}
                >
                    Você deixará de ser aluno(a) da <strong>{affiliation.organization.name}</strong>. O período fica no seu histórico.
                </ConfirmDialog>
            ) : null}
        </section>
    )
}
