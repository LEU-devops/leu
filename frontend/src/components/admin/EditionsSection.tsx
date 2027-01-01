import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { EYEBROW, ERROR_BOX, INPUT_CLASS, PANEL, SMALL_BUTTON, SMALL_DANGER, SMALL_PRIMARY } from '../copas/estilos'
import ConfirmDialog from '../ConfirmDialog'
import ResultsSection from './ResultsSection'
import { rotasCopa } from '../../config/navegacao'
import { editionLabel, useEdition } from '../../contexts/edition'
import { createCup, deleteCup, deleteEdition, getCups, makeEditionCurrent, renameCup } from '../../services/competition'
import type { CopaEdition, Cup } from '../../types/competition'


const ERRORS: [RegExp, string][] = [
    [/Cup .* already exists/, 'Já existe uma copa com esse nome.'],
    [/already has editions/, 'Esta copa já tem edições e não pode ser excluída.'],
    [/current edition cannot be deleted/, 'A edição atual não pode ser excluída. Torne outra atual antes.'],
    [/already has match results/, 'Esta edição já tem jogos com resultado, provas, participações ou resultados e não pode ser excluída.'],
    [/name is required/, 'Informe o nome.'],
]

function errorMessage(error: unknown): string {
    const text = error instanceof Error ? error.message : ''
    if (text.includes('status: 403')) return 'Você não tem permissão para gerenciar as copas.'
    const message = text.match(/"message":"([^"]+)"/)?.[1] ?? ''
    return ERRORS.find(([pattern]) => pattern.test(message))?.[1] ?? 'Não foi possível salvar.'
}

/**
 * Cups (Copa Eng, Copa Bixo...) and their editions: links to create and edit one
 * (edition-setup/EditionSetupPage), make current, delete.
 */
export default function EditionsSection() {
    const { editions, reload } = useEdition()
    const [cups, setCups] = useState<Cup[]>([])
    const [newCup, setNewCup] = useState('')
    const [renamingCup, setRenamingCup] = useState<Cup | null>(null)
    const [showingResults, setShowingResults] = useState<number | null>(null)
    const [busy, setBusy] = useState(false)
    const [error, setError] = useState<string | null>(null)
    const [confirm, setConfirm] = useState<{ kind: 'current' | 'delete', edition: CopaEdition } | { kind: 'cup', cup: Cup } | null>(null)

    useEffect(() => {
        getCups().then(setCups).catch(() => setError('Não foi possível carregar as copas.'))
    }, [])

    async function run(action: () => Promise<unknown>) {
        setBusy(true)
        setError(null)
        try {
            await action()
            await reload()
            return true
        } catch (err) {
            setError(errorMessage(err))
            return false
        } finally {
            setBusy(false)
        }
    }

    function confirmAction() {
        if (!confirm)
            return
        const action = confirm.kind === 'cup'
            ? () => deleteCup(confirm.cup.id).then(() => setCups((list) => list.filter((cup) => cup.id !== confirm.cup.id)))
            : confirm.kind === 'current'
                ? () => makeEditionCurrent(confirm.edition.id)
                : () => deleteEdition(confirm.edition.id)
        void run(action).then(() => setConfirm(null))
    }

    return (
        <section className={PANEL}>
            <div className="mb-3">
                <h3 className="text-xl">Copas e edições</h3>
                <p className="mt-1 max-w-[80ch] text-sm text-leu-gray-700">
                    Cada copa tem uma edição por ano, com suas entidades, modalidades, inscritos e chaves. A edição atual é a que todos veem por padrão.
                </p>
            </div>

            <div className="space-y-2">
                <h4 className={EYEBROW}>Copas</h4>
                <ul className="flex flex-wrap items-center gap-2">
                    {cups.map((cup) => (
                        <li key={cup.id} className="flex items-center min-h-(--tap-min) overflow-hidden rounded-full border border-leu-gray-200 bg-white text-sm font-semibold">
                            {renamingCup?.id === cup.id ? (
                                <form
                                    className="flex"
                                    onSubmit={(event) => {
                                        event.preventDefault()
                                        void run(async () => {
                                            const updated = await renameCup(cup.id, renamingCup.name.trim())
                                            setCups((list) => list.map((row) => (row.id === cup.id ? updated : row)))
                                            setRenamingCup(null)
                                        })
                                    }}
                                >
                                    <input autoFocus value={renamingCup.name} onChange={(e) => setRenamingCup({ ...renamingCup, name: e.target.value })} className="w-40 bg-transparent px-3 py-1.5 text-leu-black" />
                                    <button type="submit" className="px-2 font-bold text-leu-red">OK</button>
                                </form>
                            ) : (
                                <button type="button" onClick={() => setRenamingCup(cup)} title="Renomear" className="self-stretch pr-3 pl-4 hover:bg-leu-gray-100">{cup.name}</button>
                            )}
                            <button
                                type="button"
                                onClick={() => setConfirm({ kind: 'cup', cup })}
                                aria-label={`Excluir ${cup.name}`}
                                className="self-stretch border-l border-leu-gray-200 pr-3.5 pl-2.5 text-leu-gray-700 transition hover:bg-leu-red-soft hover:text-leu-red-hover"
                            >
                                ×
                            </button>
                        </li>
                    ))}
                    <li>
                        <form
                            className="flex gap-1"
                            onSubmit={(event) => {
                                event.preventDefault()
                                void run(async () => {
                                    const cup = await createCup(newCup.trim())
                                    setCups((list) => [...list, cup].sort((a, b) => a.name.localeCompare(b.name, 'pt-BR')))
                                    setNewCup('')
                                })
                            }}
                        >
                            <input value={newCup} onChange={(e) => setNewCup(e.target.value)} placeholder="Nova copa" maxLength={60} className={`${INPUT_CLASS} w-40`} />
                            <button type="submit" disabled={busy || !newCup.trim()} className={SMALL_BUTTON}>Adicionar</button>
                        </form>
                    </li>
                </ul>
            </div>

            {error ? <p className={`mt-4 ${ERROR_BOX}`}>{error}</p> : null}

            <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                <h4 className={EYEBROW}>Edições</h4>
                <Link to={`${rotasCopa.edicoes}/nova`} className={SMALL_PRIMARY}>Nova edição</Link>
            </div>
            <ul className="mt-2 divide-y divide-leu-gray-200 border-y border-leu-gray-200">
                {editions.map((edition) => (
                    <li key={edition.id}>
                    <div className="flex flex-wrap items-center gap-2 py-1.5 text-sm">
                        <span className="flex flex-1 flex-wrap items-center gap-2 font-semibold">
                            {editionLabel(edition)}
                            {edition.custom_name ? <span className="text-xs text-leu-gray-700">({edition.cup_name})</span> : null}
                            {edition.is_current ? <span className="rounded-full bg-leu-red px-2.5 py-0.5 text-xs font-bold text-white">atual</span> : null}
                            {edition.finished ? <span className="rounded-full bg-leu-gray-100 px-2.5 py-0.5 text-xs font-bold text-leu-gray-700">encerrada</span> : null}
                        </span>
                        <button type="button" aria-expanded={showingResults === edition.id} onClick={() => setShowingResults(showingResults === edition.id ? null : edition.id)} className={SMALL_BUTTON}>
                            Resultados
                        </button>
                        <Link to={`${rotasCopa.edicoes}/${edition.id}`} className={SMALL_BUTTON}>Editar</Link>
                        {!edition.is_current ? (
                            <>
                                <button type="button" onClick={() => setConfirm({ kind: 'current', edition })} className={SMALL_BUTTON}>Tornar atual</button>
                                <button type="button" onClick={() => setConfirm({ kind: 'delete', edition })} className={SMALL_DANGER}>Excluir</button>
                            </>
                        ) : null}
                    </div>
                    {showingResults === edition.id ? <div className="pb-3"><ResultsSection editionId={edition.id} /></div> : null}
                    </li>
                ))}
            </ul>

            {confirm ? (
                <ConfirmDialog
                    title={confirm.kind === 'current' ? 'Trocar a edição atual' : confirm.kind === 'cup' ? 'Excluir copa' : 'Excluir edição'}
                    confirmLabel={confirm.kind === 'current' ? 'Tornar atual' : 'Excluir'}
                    danger={confirm.kind !== 'current'}
                    busy={busy}
                    onCancel={() => !busy && setConfirm(null)}
                    onConfirm={confirmAction}
                >
                    {confirm.kind === 'current' ? (
                        <p>A <strong className="text-leu-black">{editionLabel(confirm.edition)}</strong> passa a ser a edição mostrada por padrão em chaveamentos, tabela, provas e pontuação para todos.</p>
                    ) : confirm.kind === 'cup' ? (
                        <p>A copa <strong className="text-leu-black">{confirm.cup.name}</strong> será excluída. Só é possível se ela não tiver nenhuma edição.</p>
                    ) : (
                        <p>
                            A <strong className="text-leu-black">{editionLabel(confirm.edition)}</strong> será excluída com seus times, modalidades, inscritos, chaves e horários. Só é possível se nada foi
                            disputado nem registrado nela (jogos com resultado, provas, participações ou resultados finais).
                        </p>
                    )}
                </ConfirmDialog>
            ) : null}
        </section>
    )
}
