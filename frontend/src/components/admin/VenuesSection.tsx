import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react'
import { EYEBROW, ERROR_BOX, INPUT_CLASS, PANEL, SMALL_BUTTON, SMALL_DANGER, SMALL_PRIMARY } from '../copas/estilos'
import { Carregando } from '../ui'
import { Chip } from '../schedule/ScheduleFields'
import { createVenue, deleteVenue, getMatches, getSports, getVenues, updateVenue } from '../../services/competition'
import type { ScheduledMatch, Sport, Venue } from '../../types/competition'

function errorMessage(error: unknown, fallback: string): string {
    const text = error instanceof Error ? error.message : ''
    if (text.includes('status: 403')) return 'Você não tem permissão para gerenciar locais.'
    const match = text.match(/"message":"([^"]+)"/)
    if (!match) return fallback
    if (match[1].includes('already exists')) return 'Já existe um local com esse nome dentro do mesmo local.'
    if (match[1].includes('under itself')) return 'Um local não pode ficar dentro de si mesmo ou de um de seus sub-locais.'
    return fallback
}

interface VenueNode extends Venue {
    children: VenueNode[]
}

/** Flat list → tree, children ordered by name. */
function buildTree(venues: Venue[]): VenueNode[] {
    const nodes = new Map<number, VenueNode>(venues.map((v) => [v.id, { ...v, children: [] }]))
    const roots: VenueNode[] = []
    for (const node of nodes.values()) {
        const parent = node.parent_id === null ? undefined : nodes.get(node.parent_id)
        if (parent) parent.children.push(node)
        else roots.push(node)
    }
    const byName = (a: VenueNode, b: VenueNode) => a.name.localeCompare(b.name)
    for (const node of nodes.values()) node.children.sort(byName)
    return roots.sort(byName)
}

/** A node and everything nested under it. */
function subtree(node: VenueNode): VenueNode[] {
    return [node, ...node.children.flatMap(subtree)]
}

const SMALL_INPUT = `${INPUT_CLASS} h-9 min-h-9 text-sm sm:text-sm`

function ParentSelect({ value, venues, exclude, onChange, disabled }: { value: string; venues: Venue[]; exclude?: Set<number>; onChange: (value: string) => void; disabled?: boolean }) {
    return (
        <select className={`${SMALL_INPUT} max-w-64`} value={value} disabled={disabled} aria-label="Dentro de" onChange={(e) => onChange(e.target.value)}>
            <option value="root">Raiz (sem local acima)</option>
            {venues.filter((v) => !exclude?.has(v.id)).map((v) => <option key={v.id} value={String(v.id)}>{v.path}</option>)}
        </select>
    )
}

interface RowProps {
    node: VenueNode
    depth: number
    venues: Venue[]
    sports: Sport[]
    matchCount: (ids: number[]) => number
    busy: boolean
    onAddChild: (parent: VenueNode) => void
    onSave: (node: VenueNode, changes: { name: string; displayName: string; parentId: number | null }) => Promise<boolean>
    onToggleSport: (node: VenueNode, sportId: number) => void
    onRemove: (node: VenueNode) => void
}

function VenueRow({ node, depth, venues, sports, matchCount, busy, onAddChild, onSave, onToggleSport, onRemove }: RowProps) {
    const [isEditing, setIsEditing] = useState(false)
    const [isPicking, setIsPicking] = useState(false)
    const [name, setName] = useState(node.name)
    const [displayName, setDisplayName] = useState(node.display_name)
    const [parent, setParent] = useState(node.parent_id === null ? 'root' : String(node.parent_id))
    const inside = subtree(node).length - 1
    const matches = matchCount(subtree(node).map((v) => v.id))
    const linked = sports.filter((sport) => node.sport_ids.includes(sport.id))

    function startEditing() {
        setName(node.name)
        setDisplayName(node.display_name)
        setParent(node.parent_id === null ? 'root' : String(node.parent_id))
        setIsEditing(true)
    }

    async function save(event: FormEvent<HTMLFormElement>) {
        event.preventDefault()
        if (await onSave(node, { name: name.trim(), displayName: displayName.trim() || name.trim(), parentId: parent === 'root' ? null : Number(parent) })) setIsEditing(false)
    }

    return (
        <>
            <li className="rounded-lg px-2 py-1 hover:bg-leu-gray-100" style={{ marginLeft: `${depth * 1.25}rem` }}>
                {isEditing ? (
                    <form className="flex flex-wrap items-center gap-2" onSubmit={save}>
                        <input className={`${SMALL_INPUT} w-36`} value={name} required autoFocus disabled={busy} aria-label="Nome" placeholder="Nome" onChange={(e) => setName(e.target.value)} />
                        <input className={`${SMALL_INPUT} w-40`} value={displayName} disabled={busy} aria-label="Nome de exibição" placeholder="Nome de exibição" onChange={(e) => setDisplayName(e.target.value)} />
                        <ParentSelect value={parent} venues={venues} exclude={new Set(subtree(node).map((v) => v.id))} disabled={busy} onChange={setParent} />
                        <button type="submit" className={SMALL_PRIMARY} disabled={busy || !name.trim()}>Salvar</button>
                        <button type="button" className={SMALL_BUTTON} disabled={busy} onClick={() => setIsEditing(false)}>Cancelar</button>
                    </form>
                ) : (
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm">
                        {depth > 0 ? <span className="text-leu-gray-700/80" aria-hidden="true">└</span> : null}
                        <span className={depth === 0 ? 'font-semibold' : ''}>{node.name}</span>
                        {node.display_name !== node.name ? <span className="text-leu-gray-700" title="Nome de exibição na tabela e no chaveamento">“{node.display_name}”</span> : null}
                        <span className="flex flex-wrap gap-1">
                            {linked.map((sport) => <span key={sport.id} className="rounded bg-leu-gray-200 px-1.5 text-xs font-semibold">{sport.name}</span>)}
                            {linked.length === 0 ? <span className="text-xs italic text-leu-gray-700">sem esportes</span> : null}
                        </span>
                        <span className="text-xs text-leu-gray-700/80">
                            {[inside > 0 ? `${inside} ${inside === 1 ? 'sub-local' : 'sub-locais'}` : null, matches > 0 ? `${matches} ${matches === 1 ? 'jogo' : 'jogos'}` : null].filter(Boolean).join(' · ')}
                        </span>
                        <span className="ml-auto flex">
                            <button type="button" className={`${SMALL_BUTTON} min-h-7`} aria-expanded={isPicking} disabled={busy} onClick={() => setIsPicking(!isPicking)}>Esportes</button>
                            <button type="button" className={`${SMALL_BUTTON} min-h-7`} disabled={busy} onClick={() => onAddChild(node)} title={`Adicionar um local dentro de ${node.name}`}>+ sub-local</button>
                            <button type="button" className={`${SMALL_BUTTON} min-h-7`} disabled={busy} onClick={startEditing}>Editar</button>
                            <button type="button" className={`${SMALL_DANGER} min-h-7`} disabled={busy} onClick={() => onRemove(node)}>Remover</button>
                        </span>
                    </div>
                )}
                {isPicking && !isEditing ? (
                    <div className="mt-1 mb-1 flex flex-wrap items-center gap-1.5">
                        {sports.map((sport) => (
                            <Chip key={sport.id} active={node.sport_ids.includes(sport.id)} onClick={() => !busy && onToggleSport(node, sport.id)}>{sport.name}</Chip>
                        ))}
                        {inside > 0 ? <span className="text-xs text-leu-gray-700">Vale também para {inside === 1 ? 'o local' : `os ${inside} locais`} dentro de {node.name}.</span> : null}
                    </div>
                ) : null}
            </li>
            {node.children.map((child) => (
                <VenueRow key={child.id} node={child} depth={depth + 1} venues={venues} sports={sports} matchCount={matchCount} busy={busy}
                    onAddChild={onAddChild} onSave={onSave} onToggleSport={onToggleSport} onRemove={onRemove} />
            ))}
        </>
    )
}

/** Venues, nested ("FEF" › "Vôlei" › "Q1"), with the name the schedule shows and the sports they are offered for. */
export default function VenuesSection() {
    const [venues, setVenues] = useState<Venue[] | null>(null)
    const [sports, setSports] = useState<Sport[]>([])
    const [matches, setMatches] = useState<ScheduledMatch[]>([])
    const [error, setError] = useState<string | null>(null)
    const [newName, setNewName] = useState('')
    const [newDisplayName, setNewDisplayName] = useState('')
    const [newParent, setNewParent] = useState('root')
    const [busy, setBusy] = useState(false)
    const nameInput = useRef<HTMLInputElement>(null)

    useEffect(() => {
        Promise.all([getVenues(), getSports(), getMatches()])
            .then(([allVenues, allSports, allMatches]) => {
                setVenues(allVenues)
                setSports(allSports)
                setMatches(allMatches)
            })
            .catch(() => setError('Não foi possível carregar os locais.'))
    }, [])

    const tree = useMemo(() => buildTree(venues ?? []), [venues])
    const parentVenue = venues?.find((v) => String(v.id) === newParent)
    // From the third level down the parent's name tells same-named courts apart ("Vôlei Q1").
    const suggested = parentVenue && parentVenue.parent_id !== null && newName.trim() ? `${parentVenue.name} ${newName.trim()}` : newName.trim()

    function matchCount(ids: number[]): number {
        const set = new Set(ids)
        return matches.filter((m) => m.venue_id !== null && set.has(m.venue_id)).length
    }

    /** Runs a change and reloads the list: paths and sports may change in several rows at once. */
    async function run(action: () => Promise<unknown>, fallback: string): Promise<boolean> {
        setError(null)
        setBusy(true)
        try {
            await action()
            setVenues(await getVenues())
            return true
        } catch (submitError) {
            setError(errorMessage(submitError, fallback))
            setVenues(await getVenues().catch(() => venues))
            return false
        } finally {
            setBusy(false)
        }
    }

    async function add(event: FormEvent<HTMLFormElement>) {
        event.preventDefault()
        const name = newName.trim()
        if (!name) return
        // A new venue starts with the sports of the one it is inside.
        const ok = await run(() => createVenue({ name, displayName: newDisplayName.trim() || suggested, parentId: parentVenue?.id ?? null, sportIds: parentVenue?.sport_ids ?? [] }),
            'Não foi possível adicionar o local.')
        if (ok) {
            setNewName('') // keep the parent, so several venues can be added under it in a row
            setNewDisplayName('')
            nameInput.current?.focus()
        }
    }

    function addChild(parent: VenueNode) {
        setNewParent(String(parent.id))
        nameInput.current?.focus()
    }

    function save(node: VenueNode, changes: { name: string; displayName: string; parentId: number | null }): Promise<boolean> {
        if (changes.name === node.name && changes.displayName === node.display_name && changes.parentId === node.parent_id) return Promise.resolve(true)
        return run(() => updateVenue(node.id, changes), 'Não foi possível alterar o local.')
    }

    /** Adds or removes the sport on the venue and on every venue inside it. */
    function toggleSport(node: VenueNode, sportId: number) {
        const on = !node.sport_ids.includes(sportId)
        const changed = subtree(node).filter((venue) => venue.sport_ids.includes(sportId) !== on)
        void run(() => Promise.all(changed.map((venue) => updateVenue(venue.id, {
            sportIds: on ? [...venue.sport_ids, sportId] : venue.sport_ids.filter((id) => id !== sportId),
        }))), 'Não foi possível alterar os esportes do local.')
    }

    function remove(node: VenueNode) {
        const ids = subtree(node).map((v) => v.id)
        const nested = ids.length - 1
        const affected = matchCount(ids)
        const warnings = [
            nested > 0 ? `Os ${nested} ${nested === 1 ? 'sub-local será removido' : 'sub-locais serão removidos'} junto.` : null,
            affected > 0 ? `${affected} ${affected === 1 ? 'jogo marcado aqui ficará' : 'jogos marcados aqui ficarão'} sem local.` : null,
        ].filter(Boolean)
        if (!window.confirm([`Remover "${node.path}"?`, ...warnings].join('\n'))) return
        void run(async () => {
            await deleteVenue(node.id)
            setMatches((current) => current.map((m) => (m.venue_id !== null && ids.includes(m.venue_id) ? { ...m, venue_id: null, venue_name: null } : m)))
            if (ids.includes(Number(newParent))) setNewParent('root')
        }, 'Não foi possível remover o local.')
    }

    return (
        <section className={PANEL}>
            <div className="mb-3">
                <h3 className="text-xl">Locais</h3>
                <p className="mt-1 max-w-[80ch] text-sm text-leu-gray-700">
                    Um local pode ficar dentro de outro ("FEF" › "Vôlei" › "Q1"). O nome de exibição é o que aparece na tabela e no chaveamento.
                    Ao agendar, cada modalidade só oferece os locais ligados ao seu esporte; ligar ou desligar um esporte num local vale também para os locais dentro dele.
                </p>
            </div>

            <form className="flex flex-wrap items-center gap-2" onSubmit={add}>
                <input ref={nameInput} className={`${SMALL_INPUT} w-36`} value={newName} required placeholder="Nome (ex.: Q1)" aria-label="Nome" onChange={(e) => setNewName(e.target.value)} />
                <input className={`${SMALL_INPUT} w-44`} value={newDisplayName} placeholder={suggested || 'Nome de exibição'} aria-label="Nome de exibição"
                    onChange={(e) => setNewDisplayName(e.target.value)} title="Vazio: a sugestão mostrada" />
                <span className="text-sm text-leu-gray-700">dentro de</span>
                <ParentSelect value={newParent} venues={venues ?? []} onChange={setNewParent} />
                <button type="submit" className={SMALL_PRIMARY} disabled={busy || !newName.trim()}>Adicionar</button>
                {parentVenue && parentVenue.sport_ids.length > 0 ? <span className="text-xs text-leu-gray-700">Começa com os esportes de {parentVenue.name}.</span> : null}
            </form>

            {error ? <p className={`mt-3 ${ERROR_BOX}`}>{error}</p> : null}

            <div className="mt-4">
                {venues === null && !error ? <Carregando /> : null}
                {venues?.length === 0 ? <p className="text-sm text-leu-gray-700">Nenhum local cadastrado.</p> : null}
                {venues && venues.length > 0 ? (
                    <>
                        <h4 className={`${EYEBROW} mb-1`}>Locais cadastrados</h4>
                        <ul className={`space-y-0.5 ${busy ? 'opacity-60' : ''}`}>
                            {tree.map((node) => (
                                <VenueRow key={node.id} node={node} depth={0} venues={venues} sports={sports} matchCount={matchCount} busy={busy}
                                    onAddChild={addChild} onSave={save} onToggleSport={toggleSport} onRemove={remove} />
                            ))}
                        </ul>
                    </>
                ) : null}
            </div>
        </section>
    )
}
