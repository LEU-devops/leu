import { useEffect, useState } from 'react'
import { ERROR_BOX, INPUT_CLASS, PANEL, PRIMARY_BUTTON, SECONDARY_BUTTON } from '../copas/estilos'
import ConfirmDialog from '../ConfirmDialog'
import { Carregando } from '../ui'
import Select from '../Select'
import { editionLabel, useEdition } from '../../contexts/edition'
import { closeEdition, getEditionResults, getTeams, reopenEdition, setEditionResults } from '../../services/competition'
import { salvamentosConcluidos } from '../../lib/salvamentos'
import type { EditionResults, ResultEntry, Team } from '../../types/competition'


/** Positions (and overall points) typed in, by organization id; "" = not ranked. */
type Draft = Record<number, { position: string, points: string }>

function errorMessage(error: unknown): string {
    const text = error instanceof Error ? error.message : ''
    if (text.includes('status: 403')) return 'Você não tem permissão para registrar resultados.'
    const message = text.match(/"message":"([^"]+)"/)?.[1] ?? ''
    if (/position must be/.test(message)) return 'Use colocações a partir de 1.'
    if (/already closed/.test(message)) return 'Esta edição já está encerrada.'
    return 'Não foi possível salvar.'
}

function draftFrom(entries: ResultEntry[]): Draft {
    return Object.fromEntries(entries.map((entry) => [entry.organization.id, { position: String(entry.position), points: entry.points === null ? '' : String(entry.points) }]))
}

/**
 * The saved final results of an edition, overall and per modality. Closing the edition fills them
 * from the live standings; they can also be typed in, e.g. for old editions without brackets.
 * Mounted with `key={editionId}`.
 */
export default function ResultsSection({ editionId }: { editionId: number }) {
    const { reload } = useEdition()
    const [results, setResults] = useState<EditionResults | null>(null)
    const [teams, setTeams] = useState<Team[]>([])
    const [scope, setScope] = useState('overall')
    const [drafts, setDrafts] = useState<Record<string, Draft>>({})
    const [busy, setBusy] = useState(false)
    const [error, setError] = useState<string | null>(null)
    const [saved, setSaved] = useState(false)
    const [confirmClose, setConfirmClose] = useState(false)

    useEffect(() => {
        Promise.all([getEditionResults(editionId), getTeams(editionId)])
            .then(([data, teamList]) => {
                setResults(data)
                setTeams(teamList)
            })
            .catch(() => setError('Não foi possível carregar os resultados.'))
    }, [editionId])

    const overall = scope === 'overall'
    const savedEntries = results ? (overall ? results.overall : results.modalities.find((m) => m.code === scope)?.results ?? []) : []
    const draft = drafts[scope] ?? draftFrom(savedEntries)

    function change(organizationId: number, field: 'position' | 'points', value: string) {
        setSaved(false)
        setDrafts({ ...drafts, [scope]: { ...draft, [organizationId]: { ...(draft[organizationId] ?? { position: '', points: '' }), [field]: value } } })
    }

    async function run(action: () => Promise<EditionResults>, after?: () => void) {
        setBusy(true)
        setError(null)
        setSaved(false)
        try {
            setResults(await action())
            setDrafts({})
            after?.()
            return true
        } catch (err) {
            setError(errorMessage(err))
            return false
        } finally {
            setBusy(false)
        }
    }

    function save() {
        const entries = teams
            .filter((team) => draft[team.id]?.position.trim())
            .map((team) => ({
                organizationId: team.id,
                position: Number(draft[team.id].position),
                points: overall && draft[team.id].points.trim() ? Number(draft[team.id].points) : null,
            }))
        void run(() => setEditionResults(editionId, scope, entries), () => setSaved(true))
    }

    const rankedFirst = [...teams].sort((a, b) => {
        const pa = Number(draft[a.id]?.position) || Infinity
        const pb = Number(draft[b.id]?.position) || Infinity
        return pa - pb || a.name.localeCompare(b.name, 'pt-BR')
    })

    return (
        <section className={PANEL}>
            <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
                <div>
                    <h3>Resultados finais</h3>
                    <p className="max-w-2xl text-sm text-leu-gray-700">
                        A classificação que fica no histórico de campeões. Ao encerrar a edição, a pontuação atual é salva aqui; você também pode digitar as colocações, por exemplo de edições antigas sem chaveamento. Empates
                        repetem a colocação.
                    </p>
                </div>
                {results ? (
                    results.edition.finished ? (
                        <button type="button" disabled={busy} onClick={() => void run(() => reopenEdition(editionId), () => void reload())} className={SECONDARY_BUTTON}>Reabrir edição</button>
                    ) : (
                        <button type="button" disabled={busy} onClick={() => setConfirmClose(true)} className={PRIMARY_BUTTON}>Encerrar edição</button>
                    )
                ) : null}
            </div>

            {error ? <p className={`mb-4 ${ERROR_BOX}`}>{error}</p> : null}
            {results === null && !error ? <Carregando /> : null}

            {results ? (
                <div className="space-y-4">
                    <div className="w-72">
                        <Select
                            value={scope}
                            options={[
                                { value: 'overall', label: 'Classificação geral' },
                                ...results.modalities.map((m) => ({ value: m.code, label: `${m.code} · ${m.name}${m.results.length > 0 ? ' ✓' : ''}` })),
                            ]}
                            onChange={(value) => {
                                setScope(value)
                                setSaved(false)
                            }}
                        />
                    </div>

                    {teams.length === 0 ? <p className="text-sm text-leu-gray-700">Adicione os times da edição para registrar a classificação.</p> : null}
                    <ul className="grid grid-cols-1 gap-2 leu-md:grid-cols-2">
                        {rankedFirst.map((team) => (
                            <li key={team.id} className="flex items-center gap-2 rounded-card-sm border border-leu-gray-200 bg-white px-3 py-1.5">
                                <span className="min-w-0 flex-1 truncate text-sm text-leu-black">{team.name}</span>
                                <input
                                    type="number"
                                    min={1}
                                    value={draft[team.id]?.position ?? ''}
                                    onChange={(event) => change(team.id, 'position', event.target.value)}
                                    placeholder="—"
                                    aria-label={`Colocação de ${team.name}`}
                                    className={`${INPUT_CLASS} w-20`}
                                />
                                <span className="text-xs text-leu-gray-700">º</span>
                                {overall ? (
                                    <input
                                        type="number"
                                        value={draft[team.id]?.points ?? ''}
                                        onChange={(event) => change(team.id, 'points', event.target.value)}
                                        placeholder="pts"
                                        aria-label={`Pontos de ${team.name}`}
                                        className={`${INPUT_CLASS} w-20`}
                                    />
                                ) : null}
                            </li>
                        ))}
                    </ul>

                    {teams.length > 0 ? (
                        <div className="flex items-center justify-end gap-3">
                            {saved ? <span className="text-sm text-emerald-700">Classificação salva.</span> : null}
                            <button type="button" disabled={busy || drafts[scope] === undefined} onClick={save} className={PRIMARY_BUTTON}>Salvar classificação</button>
                        </div>
                    ) : null}
                </div>
            ) : null}

            {confirmClose && results ? (
                <ConfirmDialog
                    title="Encerrar edição"
                    confirmLabel="Encerrar"
                    busy={busy}
                    onCancel={() => !busy && setConfirmClose(false)}
                    onConfirm={() => void run(() => salvamentosConcluidos().then(() => closeEdition(editionId)), () => void reload()).then(() => setConfirmClose(false))}
                >
                    <p>
                        A pontuação atual da <strong className="text-leu-black">{editionLabel(results.edition)}</strong> vira o resultado final: classificação geral e colocações já
                        definidas em cada modalidade. O que já estava salvo aqui é substituído. Depois você pode corrigir à mão ou reabrir a edição.
                    </p>
                </ConfirmDialog>
            ) : null}
        </section>
    )
}
