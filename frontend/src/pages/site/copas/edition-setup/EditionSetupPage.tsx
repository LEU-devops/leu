import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import CabecalhoPagina from '../../../../components/copas/CabecalhoPagina'
import { ERROR_BOX, PANEL, PRIMARY_BUTTON, SECONDARY_BUTTON, SMALL_BUTTON } from '../../../../components/copas/estilos'
import { Carregando } from '../../../../components/ui'
import { abaGerenciar, rotasCopa } from '../../../../config/navegacao'
import { editionLabel, useEdition } from '../../../../contexts/edition'
import { cx } from '../../../../lib/cx'
import { createEdition, getCups, getEditions, getEditionSetup, getModalityCatalog, getOrganizations, saveEditionSetup } from '../../../../services/competition'
import type { Cup, EditionSetup } from '../../../../types/competition'
import BracketsStep from './BracketsStep'
import CupStep from './CupStep'
import { draftOf, loadDraft, newDraft, prefill, sourceEdition, stepProblem, STEPS, storeDraft, toInput, type Catalogs, type EditionDraft, type StepKey } from './draft'
import ModalitiesStep from './ModalitiesStep'
import ReviewStep from './ReviewStep'
import TeamsStep from './TeamsStep'
import TimesStep from './TimesStep'

export interface StepProps {
    draft: EditionDraft
    update: (change: (draft: EditionDraft) => EditionDraft) => void
    catalogs: Catalogs
    /** The saved edition, with what can no longer change; null for a new one. */
    setup: EditionSetup | null
    editing: boolean
}

const ERRORS: [RegExp, string][] = [
    [/already has an edition in this year/, 'Essa copa já tem uma edição nesse ano.'],
    [/Two teams are called (.+)/, 'Duas entidades usam o nome $1.'],
    [/Modality (\w+) already has results, events or athletes/, '$1 já tem resultados, provas ou atletas e não pode sair da edição.'],
    [/Modality (\w+) already has results and cannot change/, '$1 recebeu um resultado e não pode mais mudar. Recarregue a página para ver a situação atual.'],
    [/A team of (\w+) already has/, 'Um time de $1 já tem resultados ou atletas e não pode sair da modalidade. Recarregue a página para ver a situação atual.'],
    [/Team (.+) already plays/, '$1 já tem jogos, atletas ou resultados e não pode sair da edição.'],
    [/Cup \d+ not found/, 'Essa copa não existe mais.'],
    [/Modality (\w+) not found/, 'A modalidade $1 não existe mais. Recarregue a página.'],
]

function errorMessage(error: unknown): string {
    const text = error instanceof Error ? error.message : ''
    if (text.includes('status: 403')) return 'Só a presidência e a diretoria de Esportes da LEU podem salvar edições.'
    const message = text.match(/"message":"([^"]+)"/)?.[1] ?? ''
    for (const [pattern, translation] of ERRORS) {
        const match = message.match(pattern)
        if (match) return translation.replace('$1', match[1] ?? '')
    }
    return 'Não foi possível salvar a edição. Nada foi alterado; tente de novo.'
}

interface Loaded {
    cups: Cup[]
    catalogs: Catalogs
    setup: EditionSetup | null
}

/** New edition (/gerenciar/edicoes/nova) and editing one (/gerenciar/edicoes/:id): the same steps. */
export default function EditionSetupPage() {
    const { id } = useParams()
    const editionId = id === undefined ? null : Number(id)
    return <Loader key={id ?? 'nova'} editionId={editionId} />
}

function Loader({ editionId }: { editionId: number | null }) {
    const [loaded, setLoaded] = useState<Loaded | null>(null)
    const [error, setError] = useState(false)

    useEffect(() => {
        let cancelled = false
        Promise.all([getCups(), getOrganizations(), getModalityCatalog(), getEditions(), editionId === null ? null : getEditionSetup(editionId)])
            .then(([cups, organizations, modalities, editions, setup]) => !cancelled && setLoaded({ cups, catalogs: { organizations, modalities, editions }, setup }))
            .catch(() => !cancelled && setError(true))
        return () => {
            cancelled = true
        }
    }, [editionId])

    useEffect(() => {
        window.scrollTo(0, 0)
    }, [])

    if (error)
        return (
            <p className={ERROR_BOX}>
                Não foi possível carregar a edição. <Link to={rotasCopa.gerenciar} className="underline">Voltar para Gerenciar</Link>
            </p>
        )
    return loaded ? <EditionForm {...loaded} /> : <Carregando />
}

function EditionForm({ cups, catalogs, setup }: Loaded) {
    const editing = setup !== null
    const editionId = setup?.edition.id ?? null
    const base = setup ? JSON.stringify(setup) : ''
    const navigate = useNavigate()
    const { reload, setEditionId } = useEdition()
    const [params, setParams] = useSearchParams()

    const [initial] = useState(() => (setup ? draftOf(catalogs, setup) : newDraft(catalogs)))
    const [stored] = useState(() => loadDraft(editionId, base, initial))
    const [draft, setDraft] = useState(stored ?? initial)
    const [restored, setRestored] = useState(stored !== null)
    const [source, setSource] = useState<EditionSetup | null>(null)
    const [sourceError, setSourceError] = useState(false)
    const [saving, setSaving] = useState(false)
    const [error, setError] = useState<string | null>(null)
    const savedRef = useRef(false)

    const dirty = JSON.stringify(draft) !== JSON.stringify(initial)
    useEffect(() => {
        if (!savedRef.current) storeDraft(editionId, base, dirty ? draft : null)
    }, [editionId, base, draft, dirty])

    // A new edition starts from the last one of the cup, until something is changed by hand.
    const sourceId = editing ? null : (sourceEdition(catalogs, draft.cupId)?.id ?? null)
    useEffect(() => {
        if (sourceId === null) return
        let cancelled = false
        getEditionSetup(sourceId)
            .then((loaded) => {
                if (cancelled) return
                setSource(loaded)
                setSourceError(false)
                setDraft((current) => (current.touched || current.prefilledFor === current.cupId ? current : prefill(current, catalogs, loaded)))
            })
            .catch(() => !cancelled && setSourceError(true))
        return () => {
            cancelled = true
        }
    }, [sourceId, draft.cupId, catalogs])

    const problems = STEPS.map(({ key }) => stepProblem(key, draft, catalogs, editionId))
    const firstProblem = problems.findIndex((problem) => problem !== null)
    /** The last step that can be opened: everything before it is filled in. */
    const reachable = firstProblem === -1 ? STEPS.length - 1 : firstProblem
    const wanted = STEPS.findIndex(({ key }) => key === params.get('etapa'))
    const index = Math.min(Math.max(wanted, 0), reachable)
    const step = STEPS[index]
    const loadingSource = sourceId !== null && source?.edition.id !== sourceId && !sourceError

    const titleRef = useRef<HTMLHeadingElement>(null)
    function goTo(key: StepKey, code?: string) {
        setError(null)
        setParams(code ? { etapa: key, modalidade: code } : { etapa: key })
    }
    const previousStep = useRef(step.key)
    useEffect(() => {
        if (previousStep.current === step.key) return
        previousStep.current = step.key
        window.scrollTo(0, 0)
        titleRef.current?.focus({ preventScroll: true })
    }, [step.key])

    function discard() {
        setDraft(initial)
        setRestored(false)
        goTo('copa')
    }

    async function save() {
        setSaving(true)
        setError(null)
        try {
            const input = toInput(draft, catalogs)
            const edition = editionId === null
                ? await createEdition({ ...input, makeCurrent: draft.makeCurrent })
                : (await saveEditionSetup(editionId, input)).edition
            savedRef.current = true
            storeDraft(editionId, base, null)
            setEditionId(edition.id)
            await reload().catch(() => undefined)
            navigate(abaGerenciar(edition.is_current ? 'atual' : 'edicoes'), { state: { aviso: `${editionLabel(edition)} ${editing ? 'atualizada' : 'criada'}.` } })
        } catch (saveError) {
            setError(errorMessage(saveError))
            setSaving(false)
        }
    }

    const props: StepProps = { draft, update: setDraft, catalogs, setup, editing }
    const last = index === STEPS.length - 1

    return (
        <div className="space-y-4">
            <CabecalhoPagina rotulo="Administração" titulo={setup ? `Editar ${editionLabel(setup.edition)}` : 'Nova edição'}>
                {editing ? 'As mudanças só valem depois de salvar, na última etapa.' : 'Nada é publicado até você criar a edição, na última etapa.'}
            </CabecalhoPagina>

            {restored ? (
                <p className="flex flex-wrap items-center gap-x-3 rounded-card-sm bg-leu-gray-100 px-4 py-2 text-sm text-leu-gray-700">
                    Continuando o que você tinha começado neste navegador.
                    <button type="button" onClick={discard} className={SMALL_BUTTON}>Descartar e recomeçar</button>
                </p>
            ) : null}

            <nav aria-label="Etapas">
                <ol className="m-0 flex list-none flex-wrap gap-1.5 p-0">
                    {STEPS.map(({ key, label }, position) => (
                        <li key={key}>
                            <button
                                type="button"
                                disabled={position > reachable}
                                aria-current={position === index ? 'step' : undefined}
                                onClick={() => goTo(key)}
                                className={cx(
                                    'inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full border border-leu-gray-200 bg-white px-3 text-[13px] font-semibold text-leu-black transition-colors hover:border-leu-black disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:border-leu-gray-200',
                                    position === index && 'border-leu-black bg-leu-black text-white',
                                )}
                            >
                                <span className="text-xs opacity-70">{position + 1}</span>
                                {label}
                            </button>
                        </li>
                    ))}
                </ol>
            </nav>

            <section className={`${PANEL} p-4 sm:p-5`}>
                <h3 ref={titleRef} tabIndex={-1} className="mb-3 text-xl focus:outline-none">{step.label}</h3>
                {sourceError && !editing ? <p className={`mb-4 ${ERROR_BOX}`}>Não foi possível copiar as entidades e modalidades da última edição. Confira as duas listas à mão.</p> : null}
                {step.key === 'copa' ? <CupStep {...props} cups={cups} /> : null}
                {step.key === 'entidades' ? <TeamsStep {...props} /> : null}
                {step.key === 'modalidades' ? <ModalitiesStep {...props} source={source} /> : null}
                {step.key === 'chaveamentos' ? <BracketsStep {...props} code={params.get('modalidade')} onPick={(code) => goTo('chaveamentos', code)} /> : null}
                {step.key === 'horarios' ? <TimesStep {...props} source={source} /> : null}
                {step.key === 'revisao' ? <ReviewStep {...props} cups={cups} /> : null}

                {error ? <p role="alert" className={`mt-4 ${ERROR_BOX}`}>{error}</p> : null}

                <div className="mt-5 flex flex-wrap items-center gap-3 border-t border-leu-gray-200 pt-4">
                    {index > 0 ? (
                        <button type="button" disabled={saving} onClick={() => goTo(STEPS[index - 1].key)} className={SECONDARY_BUTTON}>Voltar</button>
                    ) : (
                        <Link to={abaGerenciar(setup?.edition.is_current ? 'atual' : 'edicoes')} className={SECONDARY_BUTTON}>Voltar</Link>
                    )}
                    {last ? (
                        <button type="button" disabled={saving || (editing && !dirty)} onClick={() => void save()} className={PRIMARY_BUTTON}>
                            {saving ? 'Salvando...' : editing ? 'Salvar alterações' : 'Criar edição'}
                        </button>
                    ) : (
                        <button type="button" disabled={problems[index] !== null || loadingSource} onClick={() => goTo(STEPS[index + 1].key)} className={PRIMARY_BUTTON}>Continuar</button>
                    )}
                    {problems[index] ? <span className="text-sm text-leu-gray-700">{problems[index]}</span> : null}
                    {last && editing && !dirty ? <span className="text-sm text-leu-gray-700">Nada mudou ainda.</span> : null}
                </div>
            </section>
        </div>
    )
}
