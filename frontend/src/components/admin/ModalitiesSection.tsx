import { useEffect, useState, type FormEvent } from 'react'
import { ERROR_BOX, INPUT_CLASS, PANEL, SMALL_BUTTON, SMALL_DANGER, SMALL_PRIMARY } from '../copas/estilos'
import ConfirmDialog from '../ConfirmDialog'
import { Carregando } from '../ui'
import Select from '../Select'
import { formatMinutes, MAX_MINUTES, MIN_MINUTES } from '../schedule/time'
import {
    createModality,
    createSport,
    deleteModality,
    deleteSport,
    getModalityCatalog,
    getSports,
    updateModality,
    updateSport,
    type SportInput,
} from '../../services/competition'
import { GENDER_OPTIONS, type CatalogModality, type Gender, type ModalityType, type Sport } from '../../types/competition'

const TYPE_OPTIONS: { value: ModalityType, label: string }[] = [
    { value: 'chaveamento', label: 'Chaveamento' },
    { value: 'provas', label: 'Provas' },
]
const TYPE_LABEL: Record<ModalityType, string> = { chaveamento: 'Chaveamento', provas: 'Provas' }
const GENDER_LABEL = Object.fromEntries(GENDER_OPTIONS.map((option) => [option.value, option.label])) as Record<Gender, string>
/** Typical durations: a match, an event. */
const TYPE_MINUTES: Record<ModalityType, number> = { chaveamento: 90, provas: 30 }
const MINUTES_STEP = 15

const ERRORS: [RegExp, string][] = [
    [/Modality \w+ already exists/, 'Já existe uma modalidade com esse código.'],
    [/Modality (\w+) already is (.+)/, 'A modalidade $1 já é $2.'],
    [/Sport (.+) already exists/, 'Já existe o esporte $1.'],
    [/sport already has a bracket/, 'Este esporte já foi disputado em alguma edição e não pode ser excluído.'],
    [/modality already has a bracket/, 'Este naipe já foi disputado em alguma edição e não pode ser excluído.'],
    [/type cannot change/, 'Este esporte já foi disputado, então o tipo não pode mudar.'],
    [/code must have/, 'O código deve ter 2 ou 3 letras.'],
    [/defaultMinutes/, `A duração deve ser de ${MIN_MINUTES} a ${MAX_MINUTES} minutos.`],
    [/name is required/, 'Dê um nome ao esporte (até 60 letras).'],
]

function errorMessage(error: unknown): string {
    const text = error instanceof Error ? error.message : ''
    if (text.includes('status: 403')) return 'Você não tem permissão para gerenciar modalidades.'
    const message = text.match(/"message":"([^"]+)"/)?.[1] ?? ''
    for (const [pattern, translation] of ERRORS) {
        const match = message.match(pattern)
        if (match) return translation.replace('$1', match[1] ?? '').replace('$2', match[2] ?? '')
    }
    return 'Não foi possível salvar.'
}

const SMALL_INPUT = `${INPUT_CLASS} h-9 min-h-9 text-sm sm:text-sm`
const SMALL_SELECT = 'min-h-9 py-0.5 text-sm'
const TINY_BUTTON = 'grid h-5 w-5 cursor-pointer place-items-center rounded-full text-[11px] leading-none text-leu-gray-700 hover:bg-white hover:text-leu-black disabled:cursor-not-allowed disabled:opacity-40'
const TINY_PRIMARY = `${SMALL_PRIMARY} min-h-7 px-2.5 text-xs`
const TINY_SECONDARY = `${SMALL_BUTTON} min-h-7 px-2 text-xs`
const EMPTY_SPORT: SportInput = { name: '', type: 'chaveamento', defaultMinutes: TYPE_MINUTES.chaveamento }

/** Minutes with − and + buttons that go to the previous or next multiple of 15; any value can still be typed. */
function MinutesStepper({ value, onChange }: { value: number, onChange: (minutes: number) => void }) {
    const clamp = (minutes: number) => Math.min(MAX_MINUTES, Math.max(MIN_MINUTES, minutes))
    const down = () => onChange(clamp(Math.ceil(value / MINUTES_STEP) * MINUTES_STEP - MINUTES_STEP))
    const up = () => onChange(clamp(Math.floor(value / MINUTES_STEP) * MINUTES_STEP + MINUTES_STEP))
    const STEP_BUTTON = 'grid h-9 w-8 shrink-0 cursor-pointer place-items-center text-base font-bold text-leu-black hover:bg-leu-gray-100 disabled:cursor-not-allowed disabled:opacity-40'
    return (
        <span className="inline-flex items-center gap-1.5 text-sm text-leu-gray-700" title="Duração padrão de cada jogo, ou de cada prova">
            <span className="inline-flex items-center overflow-hidden rounded-full border border-leu-gray-200 bg-white">
                <button type="button" className={STEP_BUTTON} onClick={down} disabled={value <= MIN_MINUTES} aria-label="Menos 15 minutos">−</button>
                <input type="number" min={MIN_MINUTES} max={MAX_MINUTES} step={1} value={value || ''} onChange={(e) => onChange(Number(e.target.value))} aria-label="Duração padrão em minutos" required
                    className="h-9 w-12 border-x border-leu-gray-200 bg-transparent text-center text-sm text-leu-black tabular-nums outline-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none" />
                <button type="button" className={STEP_BUTTON} onClick={up} disabled={value >= MAX_MINUTES} aria-label="Mais 15 minutos">+</button>
            </span>
            min
        </span>
    )
}

/** Name, type and default duration of a sport. Changing the type moves an untouched duration to the new type's typical one. */
function SportFields({ value, onChange }: { value: SportInput, onChange: (value: SportInput) => void }) {
    const set = (change: Partial<SportInput>) => onChange({ ...value, ...change })
    return (
        <>
            <input value={value.name} onChange={(e) => set({ name: e.target.value })} placeholder="Esporte (ex.: Vôlei)" aria-label="Nome do esporte" maxLength={60}
                className={`${SMALL_INPUT} w-44`} required />
            <div className="w-36">
                <Select value={value.type} options={TYPE_OPTIONS} className={SMALL_SELECT}
                    onChange={(type) => set({ type, defaultMinutes: value.defaultMinutes === TYPE_MINUTES[value.type] ? TYPE_MINUTES[type] : value.defaultMinutes })} />
            </div>
            <MinutesStepper value={value.defaultMinutes} onChange={(defaultMinutes) => set({ defaultMinutes })} />
        </>
    )
}

/** A code suggestion for a new gender: the sport's initial and the gender's ("Vôlei" + feminino → "VF"), when free. */
function suggestCode(sport: string, gender: Gender, taken: Set<string>): string {
    const initial = sport.normalize('NFD').replace(/[^A-Za-z]/g, '').charAt(0).toUpperCase()
    const code = `${initial}${gender.charAt(0).toUpperCase()}`
    return code.length === 2 && !taken.has(code) ? code : ''
}

type Editing =
    | { kind: 'sport', id: number, value: SportInput }
    | { kind: 'gender', code: string, gender: Gender }
    | { kind: 'new-gender', sportId: number, code: string, gender: Gender }

type ToDelete = { kind: 'sport', sport: Sport, modalities: CatalogModality[] } | { kind: 'modality', modality: CatalogModality }

/**
 * The modality catalog, shared by every edition: each sport with its type and default duration,
 * and a small badge per gender ("naipe") it is played in. Which of them an edition has is picked in its setup.
 */
export default function ModalitiesSection() {
    const [sports, setSports] = useState<Sport[] | null>(null)
    const [catalog, setCatalog] = useState<CatalogModality[]>([])
    const [draft, setDraft] = useState<SportInput>(EMPTY_SPORT)
    const [editing, setEditing] = useState<Editing | null>(null)
    const [toDelete, setToDelete] = useState<ToDelete | null>(null)
    const [busy, setBusy] = useState(false)
    const [error, setError] = useState<string | null>(null)

    async function reload() {
        const [allSports, allModalities] = await Promise.all([getSports(), getModalityCatalog()])
        setSports(allSports.sort((a, b) => a.name.localeCompare(b.name, 'pt-BR')))
        setCatalog(allModalities)
    }

    useEffect(() => {
        reload().catch(() => setError('Não foi possível carregar as modalidades.'))
    }, [])

    const taken = new Set(catalog.map((modality) => modality.code))

    /** Runs a change and reloads: a rename or a removal touches several rows at once. */
    async function run(action: () => Promise<unknown>): Promise<boolean> {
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

    async function addSport(event: FormEvent) {
        event.preventDefault()
        if (await run(() => createSport({ ...draft, name: draft.name.trim() }))) setDraft(EMPTY_SPORT)
    }

    async function saveEditing(event: FormEvent) {
        event.preventDefault()
        const current = editing
        if (!current) return
        const action = current.kind === 'sport'
            ? () => updateSport(current.id, { ...current.value, name: current.value.name.trim() })
            : current.kind === 'gender'
                ? () => updateModality(current.code, current.gender)
                : () => createModality({ code: current.code.trim().toUpperCase(), sportId: current.sportId, gender: current.gender })
        if (await run(action)) setEditing(null)
    }

    function remove() {
        const target = toDelete
        if (!target) return
        const action = target.kind === 'sport' ? () => deleteSport(target.sport.id) : () => deleteModality(target.modality.code)
        void run(action).finally(() => setToDelete(null))
    }

    return (
        <section className={PANEL}>
            <div className="mb-3">
                <h3 className="text-xl">Modalidades</h3>
                <p className="mt-1 max-w-[80ch] text-sm text-leu-gray-700">
                    Cada esporte diz como é decidido (chaveamento ou provas) e a duração padrão de cada jogo ou prova. Os naipes são as modalidades que cada edição escolhe.
                </p>
            </div>

            <form onSubmit={addSport} className="flex flex-wrap items-center gap-2">
                <SportFields value={draft} onChange={setDraft} />
                <button type="submit" disabled={busy || !draft.name.trim()} className={SMALL_PRIMARY}>Criar esporte</button>
            </form>

            {error ? <p className={`mt-3 ${ERROR_BOX}`}>{error}</p> : null}

            <div className="mt-4">
                {sports === null && !error ? <Carregando /> : null}
                {sports?.length === 0 ? <p className="text-sm text-leu-gray-700">Nenhum esporte cadastrado.</p> : null}
                <ul className="grid gap-2 lg:grid-cols-2">
                    {sports?.map((sport) => {
                        const own = catalog.filter((modality) => modality.sport_id === sport.id)
                            .sort((a, b) => GENDER_OPTIONS.findIndex((o) => o.value === a.gender) - GENDER_OPTIONS.findIndex((o) => o.value === b.gender))
                        const free = GENDER_OPTIONS.map((option) => option.value).filter((gender) => !own.some((modality) => modality.gender === gender))
                        const sportForm = editing?.kind === 'sport' && editing.id === sport.id ? editing : null
                        const adding = editing?.kind === 'new-gender' && editing.sportId === sport.id ? editing : null

                        return (
                            <li key={sport.id} className="rounded-card-sm border border-leu-gray-200 px-3 py-2">
                                {sportForm ? (
                                    <form onSubmit={saveEditing} className="flex flex-wrap items-center gap-2">
                                        <SportFields value={sportForm.value} onChange={(value) => setEditing({ ...sportForm, value })} />
                                        <button type="submit" disabled={busy || !sportForm.value.name.trim()} className={SMALL_PRIMARY}>Salvar</button>
                                        <button type="button" onClick={() => setEditing(null)} className={SMALL_BUTTON}>Cancelar</button>
                                    </form>
                                ) : (
                                    <div className="flex flex-wrap items-center gap-x-2">
                                        <span className="font-semibold text-leu-black">{sport.name}</span>
                                        <span className="text-sm text-leu-gray-700">{TYPE_LABEL[sport.type]} · {formatMinutes(sport.default_minutes)}</span>
                                        <span className="ml-auto flex">
                                            <button type="button" disabled={busy} className={`${SMALL_BUTTON} min-h-7 px-2.5`}
                                                onClick={() => setEditing({ kind: 'sport', id: sport.id, value: { name: sport.name, type: sport.type, defaultMinutes: sport.default_minutes } })}>
                                                Editar
                                            </button>
                                            <button type="button" disabled={busy} className={`${SMALL_DANGER} min-h-7 px-2.5`} onClick={() => setToDelete({ kind: 'sport', sport, modalities: own })}>Excluir</button>
                                        </span>
                                    </div>
                                )}

                                {/* Genders ("naipes"): a small badge each, to change or remove, and one more to add. */}
                                <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                                    {own.length === 0 && !adding ? <span className="text-xs text-leu-gray-700">Nenhum naipe.</span> : null}
                                    {own.map((modality) => {
                                        const genderForm = editing?.kind === 'gender' && editing.code === modality.code ? editing : null
                                        if (genderForm)
                                            return (
                                                <form key={modality.code} onSubmit={saveEditing} className="inline-flex items-center gap-1">
                                                    <span className="text-xs font-bold tracking-wider text-leu-gray-700">{modality.code}</span>
                                                    <div className="w-32">
                                                        <Select value={genderForm.gender} options={GENDER_OPTIONS.filter((o) => o.value === modality.gender || free.includes(o.value))}
                                                            onChange={(gender) => setEditing({ ...genderForm, gender })} className="min-h-7 py-0 text-xs" />
                                                    </div>
                                                    <button type="submit" disabled={busy || genderForm.gender === modality.gender} className={TINY_PRIMARY}>Salvar</button>
                                                    <button type="button" onClick={() => setEditing(null)} className={TINY_SECONDARY}>Cancelar</button>
                                                </form>
                                            )
                                        return (
                                            <span key={modality.code} className="inline-flex h-6 items-center gap-1 rounded-full bg-leu-gray-100 pr-0.5 pl-2 text-xs text-leu-black" title={modality.name}>
                                                <span className="font-bold tracking-wider">{modality.code}</span>
                                                <span className="text-leu-gray-700">{GENDER_LABEL[modality.gender]}</span>
                                                <button type="button" className={TINY_BUTTON} disabled={busy || free.length === 0} aria-label={`Trocar o naipe de ${modality.name}`}
                                                    title={free.length === 0 ? 'O esporte já tem todos os naipes' : 'Trocar o naipe'}
                                                    onClick={() => setEditing({ kind: 'gender', code: modality.code, gender: modality.gender })}>✎</button>
                                                <button type="button" className={`${TINY_BUTTON} hover:text-leu-red`} disabled={busy} aria-label={`Excluir ${modality.name}`} title="Excluir naipe"
                                                    onClick={() => setToDelete({ kind: 'modality', modality })}>✕</button>
                                            </span>
                                        )
                                    })}

                                    {adding ? (
                                        <form onSubmit={saveEditing} className="inline-flex flex-wrap items-center gap-1">
                                            <input value={adding.code} onChange={(e) => setEditing({ ...adding, code: e.target.value.toUpperCase() })} maxLength={3} placeholder="Código" aria-label="Código"
                                                autoFocus className={`${INPUT_CLASS} h-7 min-h-7 w-20 px-2.5 text-xs uppercase sm:text-xs`} required />
                                            <div className="w-32">
                                                <Select value={adding.gender} options={GENDER_OPTIONS.filter((o) => free.includes(o.value))} className="min-h-7 py-0 text-xs"
                                                    // A suggested code follows the gender; a typed one stays.
                                                    onChange={(gender) => setEditing({ ...adding, gender, code: adding.code === suggestCode(sport.name, adding.gender, taken) ? suggestCode(sport.name, gender, taken) : adding.code })} />
                                            </div>
                                            <button type="submit" disabled={busy || adding.code.trim().length < 2} className={TINY_PRIMARY}>Adicionar</button>
                                            <button type="button" onClick={() => setEditing(null)} className={TINY_SECONDARY}>Cancelar</button>
                                        </form>
                                    ) : free.length > 0 ? (
                                        <button type="button" disabled={busy}
                                            onClick={() => setEditing({ kind: 'new-gender', sportId: sport.id, gender: free[0], code: suggestCode(sport.name, free[0], taken) })}
                                            className="inline-flex h-6 cursor-pointer items-center rounded-full border border-dashed border-leu-gray-400 px-2 text-xs font-semibold text-leu-gray-700 hover:border-leu-black hover:text-leu-black disabled:cursor-not-allowed">
                                            + Naipe
                                        </button>
                                    ) : null}
                                </div>
                            </li>
                        )
                    })}
                </ul>
            </div>

            {toDelete ? (
                <ConfirmDialog title={toDelete.kind === 'sport' ? 'Excluir esporte' : 'Excluir naipe'} confirmLabel="Excluir" danger busy={busy} onCancel={() => !busy && setToDelete(null)} onConfirm={remove}>
                    {toDelete.kind === 'sport' ? (
                        <p>
                            O esporte <strong className="text-leu-black">{toDelete.sport.name}</strong>
                            {toDelete.modalities.length > 0 ? <> e seus naipes ({toDelete.modalities.map((m) => m.code).join(', ')}) serão excluídos</> : ' será excluído'} de{' '}
                            <strong className="text-leu-black">todas as edições</strong>, e os locais deixam de ser ligados a ele. Só é possível se nada dele tiver sido disputado.
                        </p>
                    ) : (
                        <p>
                            A modalidade <strong className="text-leu-black">{toDelete.modality.name}</strong> será excluída de <strong className="text-leu-black">todas as edições</strong>.
                            Só é possível se ela nunca tiver sido disputada (sem chave, inscrições, provas ou participações). Para tirá-la só de uma edição, edite a edição.
                        </p>
                    )}
                </ConfirmDialog>
            ) : null}
        </section>
    )
}
