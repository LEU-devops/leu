import { joinLocal, slotsByDay } from '../../../../components/schedule/time'
import { fitSlots, isComplete, slotsFromApi, slotsToApi, type DraftSlot } from '../../../../components/bracket/slots'
import type { CatalogModality, CopaEdition, EditionSetup, EditionSetupInput, ModalityType } from '../../../../types/competition'
import type { OrganizationHierarchy } from '../../../../types/organizations'

/**
 * What the edition form is filling in. Teams and modalities taken out stay here with
 * `included: false`, so putting them back recovers their name, registrations and bracket.
 */
export interface EditionDraft {
    cupId: number | null
    year: string
    name: string
    makeCurrent: boolean
    teams: Record<number, { included: boolean, name: string }>
    modalities: Record<string, { included: boolean, teamIds: number[], slots: DraftSlot[] | null }>
    /** Default start times: local day ("YYYY-MM-DD") → local times ("HH:MM"), in order. */
    days: Record<string, string[]>
    /** New edition: the cup whose last edition filled in the teams and modalities. */
    prefilledFor: number | null
    /** Teams or modalities were changed by hand, so another cup no longer replaces them. */
    touched: boolean
}

export interface Catalogs {
    organizations: OrganizationHierarchy[]
    modalities: CatalogModality[]
    editions: CopaEdition[]
}

export function defaultTeamName(shortName: string): string {
    return shortName.replace(/^AAA(?=.)/, '')
}

function draftTeams(catalogs: Catalogs, setup: EditionSetup | null): EditionDraft['teams'] {
    return Object.fromEntries(catalogs.organizations.map((organization) => {
        const team = setup?.teams.find((row) => row.organization_id === organization.id)
        return [organization.id, { included: team !== undefined, name: team?.display_name ?? defaultTeamName(organization.short_name) }]
    }))
}

export function newDraft(catalogs: Catalogs): EditionDraft {
    return {
        cupId: null, year: String(new Date().getFullYear()), name: '', makeCurrent: false, prefilledFor: null, touched: false,
        days: {},
        teams: draftTeams(catalogs, null),
        modalities: Object.fromEntries(catalogs.modalities.map(({ code }) => [code, { included: true, teamIds: [], slots: null }])),
    }
}

/** The edition a new one starts from: the last of the same cup, else the last of any cup. `editions` is newest first. */
export function sourceEdition(catalogs: Catalogs, cupId: number | null): CopaEdition | null {
    if (cupId === null) return null
    return catalogs.editions.find((edition) => edition.cup_id === cupId) ?? catalogs.editions[0] ?? null
}

/**
 * Starts from the teams and modalities of another edition. Who plays each
 * modality changes every year, so it starts empty, and so do the days.
 */
export function prefill(draft: EditionDraft, catalogs: Catalogs, source: EditionSetup): EditionDraft {
    return {
        ...draft,
        prefilledFor: draft.cupId,
        teams: draftTeams(catalogs, source),
        modalities: Object.fromEntries(catalogs.modalities.map(({ code }) => [
            code, { included: source.modalities.some((modality) => modality.code === code), teamIds: [], slots: null },
        ])),
    }
}

/** ISO start times grouped by local day, as the draft keeps them. */
export function daysOf(slots: string[]): EditionDraft['days'] {
    return Object.fromEntries(slotsByDay(slots))
}

export function draftOf(catalogs: Catalogs, setup: EditionSetup): EditionDraft {
    const { edition } = setup
    return {
        cupId: edition.cup_id, year: String(edition.year), name: edition.custom_name ?? '', makeCurrent: edition.is_current, prefilledFor: null, touched: true,
        days: daysOf(setup.time_slots),
        teams: draftTeams(catalogs, setup),
        modalities: Object.fromEntries(catalogs.modalities.map(({ code }) => {
            const modality = setup.modalities.find((row) => row.code === code)
            return [code, { included: modality !== undefined, teamIds: modality?.team_ids ?? [], slots: slotsFromApi(modality?.slots ?? null) }]
        })),
    }
}

export interface ChosenTeam {
    id: number
    name: string
}

export interface ChosenModality {
    code: string
    name: string
    type: ModalityType
    teams: ChosenTeam[]
    /** The bracket being assembled, already fitted to the teams; null when the modality has none or too few teams. */
    slots: DraftSlot[] | null
}

/** What the draft really has: only the included teams and modalities, by name. */
export function chosen(draft: EditionDraft, catalogs: Catalogs): { teams: ChosenTeam[], modalities: ChosenModality[] } {
    const teams = catalogs.organizations
        .filter(({ id }) => draft.teams[id]?.included)
        .map(({ id }) => ({ id, name: draft.teams[id].name.trim() }))
        .sort((a, b) => a.name.localeCompare(b.name, 'pt-BR'))
    const modalities = catalogs.modalities.filter(({ code }) => draft.modalities[code]?.included).map(({ code, name, type }) => {
        const registered = teams.filter((team) => draft.modalities[code].teamIds.includes(team.id))
        return { code, name, type, teams: registered, slots: type === 'chaveamento' ? fitSlots(draft.modalities[code].slots, registered.map((team) => team.id)) : null }
    })
    return { teams, modalities }
}

export function toInput(draft: EditionDraft, catalogs: Catalogs): EditionSetupInput {
    const { teams, modalities } = chosen(draft, catalogs)
    return {
        cupId: draft.cupId ?? 0,
        year: Number(draft.year),
        name: draft.name.trim() || null,
        teams: teams.map((team) => ({ organizationId: team.id, displayName: team.name })),
        modalities: modalities.map((modality) => ({ code: modality.code, teamIds: modality.teams.map((team) => team.id), slots: slotsToApi(modality.slots) })),
        timeSlots: Object.entries(draft.days).flatMap(([date, times]) => times.map((time) => joinLocal(date, time) ?? '')).filter(Boolean),
    }
}

// --- STEPS ---

export const STEPS = [
    { key: 'copa', label: 'Copa e ano' },
    { key: 'entidades', label: 'Entidades' },
    { key: 'modalidades', label: 'Modalidades e inscritos' },
    { key: 'chaveamentos', label: 'Chaveamentos' },
    { key: 'horarios', label: 'Horários' },
    { key: 'revisao', label: 'Revisão' },
] as const
export type StepKey = (typeof STEPS)[number]['key']

/** What stops a step from being finished, or null. `editionId` is the edition being edited. */
export function stepProblem(step: StepKey, draft: EditionDraft, catalogs: Catalogs, editionId: number | null): string | null {
    const { teams, modalities } = chosen(draft, catalogs)
    if (step === 'copa') {
        const year = Number(draft.year)
        if (draft.cupId === null) return 'Escolha a copa.'
        if (!Number.isInteger(year) || year < 1950 || year > 2100) return 'Informe um ano entre 1950 e 2100.'
        if (catalogs.editions.some((edition) => edition.id !== editionId && edition.cup_id === draft.cupId && edition.year === year))
            return `Essa copa já tem uma edição em ${year}.`
    }
    if (step === 'entidades') {
        if (editionId === null && teams.length < 2) return 'Selecione pelo menos duas entidades.'
        if (teams.some((team) => !team.name)) return 'Toda entidade participante precisa de um nome na copa.'
        const names = teams.map((team) => team.name.toLowerCase())
        const repeated = teams.find((team, index) => names.indexOf(team.name.toLowerCase()) !== index)
        if (repeated) return `Duas entidades usam o nome ${repeated.name}.`
    }
    if (step === 'modalidades' && editionId === null && modalities.length === 0) return 'Inclua pelo menos uma modalidade.'
    return null
}

/** Things worth knowing before saving: what stays pending and what a change throws away. */
export function reviewNotes(draft: EditionDraft, catalogs: Catalogs, setup: EditionSetup | null): string[] {
    const { modalities } = chosen(draft, catalogs)
    const notes: string[] = []
    for (const modality of modalities) {
        const before = setup?.modalities.find((row) => row.code === modality.code)
        const started = modality.slots?.some((slot) => typeof slot === 'number') ?? false
        const next = slotsToApi(modality.slots)
        if (modality.slots && started && !isComplete(modality.slots))
            notes.push(`A chave de ${modality.name} está incompleta e não será salva. Ela fica pendente.`)
        if (before?.slots && !next)
            notes.push(`A chave atual de ${modality.name} será apagada${before.scheduled ? ', com datas, locais e times neutros' : ''}.`)
        else if (before?.slots && before.scheduled && JSON.stringify(before.slots) !== JSON.stringify(next))
            notes.push(`A chave de ${modality.name} mudou: as datas, os locais e os times neutros já marcados nela serão apagados.`)
        if (modality.teams.length > MAX_SCORING_TEAMS)
            notes.push(`${modality.name} tem ${modality.teams.length} inscritos. A tabela de pontos vai até ${MAX_SCORING_TEAMS}, então ela não entra na pontuação geral.`)
    }
    for (const before of setup?.modalities ?? []) {
        if (!modalities.some((modality) => modality.code === before.code) && (before.slots || before.team_ids.length > 0))
            notes.push(`${before.name} sai da edição, com os inscritos${before.slots ? ' e a chave' : ''}.`)
    }
    return notes
}

/** PONTUACAO.md: the tables stop at this many teams. */
const MAX_SCORING_TEAMS = 9

// --- STORAGE ---

/**
 * The draft is kept in this browser until it is saved or discarded. `base` is the setup an edit
 * started from: when the edition changed meanwhile, the old draft no longer applies.
 */
function storageKey(editionId: number | null): string {
    return `leu_copa_rascunho_${editionId ?? 'nova'}`
}

export function loadDraft(editionId: number | null, base: string, initial: EditionDraft): EditionDraft | null {
    try {
        const stored = JSON.parse(localStorage.getItem(storageKey(editionId)) ?? 'null') as { base: string, draft: EditionDraft } | null
        if (!stored || stored.base !== base) return null
        // Organizations and modalities created since then come from `initial`.
        return {
            ...initial, ...stored.draft,
            teams: { ...initial.teams, ...stored.draft.teams },
            modalities: { ...initial.modalities, ...stored.draft.modalities },
        }
    } catch {
        return null
    }
}

export function storeDraft(editionId: number | null, base: string, draft: EditionDraft | null) {
    try {
        if (draft) localStorage.setItem(storageKey(editionId), JSON.stringify({ base, draft }))
        else localStorage.removeItem(storageKey(editionId))
    } catch {
        // Private mode: the draft just is not remembered.
    }
}

