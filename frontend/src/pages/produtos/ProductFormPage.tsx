import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react'
import { Link, useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import ConfirmDialog from '../../components/ConfirmDialog'
import Loading from '../../components/Loading'
import OrganizationLogo from '../../components/OrganizationLogo'
import { INPUT_CLASS, LABEL_CLASS } from '../../components/calendar/TimingFields'
import ImagesEditor, { type EditorImage } from '../../components/products/ImagesEditor'
import SalesWindowFields from '../../components/products/SalesWindowFields'
import SizesEditor from '../../components/products/SizesEditor'
import { uploadUrl } from '../../services/organizations'
import {
    createProduct,
    deleteProduct,
    deleteProductImage,
    getProduct,
    getProductOwners,
    getSalesEvents,
    productErrorMessage,
    reorderProductImages,
    updateProduct,
    uploadProductImage,
} from '../../services/products'
import type { CalendarOwnerOption } from '../../types/calendar'
import { PRODUCT_CATEGORIES, type Product, type ProductCategory, type ProductInput, type ProductStatus, type SalesEventOption, type SalesInput } from '../../types/products'
import { addDays, ownerLabel, toInstant, todayKey } from '../../utils/calendar'
import {
    CATEGORY_OPTION_LABELS,
    newSize,
    ownerParam,
    parsePrice,
    priceInput,
    type SalesDraft,
    type SizeDraft,
} from '../../utils/products'

const MAX_IMAGES = 8

const STATUS_OPTIONS: { value: ProductStatus, label: string, hint: string }[] = [
    { value: 'publicado', label: 'Na vitrine', hint: 'Todo mundo vê.' },
    { value: 'rascunho', label: 'Rascunho', hint: 'Só a gestão vê.' },
    { value: 'arquivado', label: 'Arquivado', hint: 'Sai da vitrine e fica guardado.' },
]

const CHIP = 'rounded-full border px-3 py-1.5 text-sm transition'
const CHIP_IDLE = 'border-white/10 text-zinc-300 hover:bg-white/5'
const CHIP_ACTIVE = 'border-red-500/60 bg-red-950/50 text-zinc-50'

interface Draft {
    name: string
    description: string
    category: ProductCategory
    price: string
    memberPrice: string
    purchaseUrl: string
    status: ProductStatus
    soldOut: boolean
    sizes: SizeDraft[]
    items: string[]
    sales: SalesDraft
}

function emptySales(): SalesDraft {
    const today = todayKey()
    return { mode: 'nenhuma', opensDay: today, opensTime: '12:00', closes: false, closesDay: addDays(today, 7), closesTime: '23:59', opensEventId: '', closesEventId: '' }
}

function emptyDraft(): Draft {
    return {
        name: '', description: '', category: 'roupa', price: '', memberPrice: '', purchaseUrl: '',
        status: 'publicado', soldOut: false, sizes: [], items: [], sales: emptySales(),
    }
}

function draftOf(product: Product): Draft {
    const hasWindow = product.sales.opens_at !== null || product.sales.closes_at !== null
    return {
        name: product.name,
        description: product.description ?? '',
        category: product.category,
        price: priceInput(product.price_cents),
        memberPrice: priceInput(product.member_price_cents),
        purchaseUrl: product.purchase_url ?? '',
        status: product.status,
        soldOut: product.sold_out,
        sizes: product.sizes.map((size) => newSize(size.label, size.price_cents, size.member_price_cents)),
        items: product.items,
        sales: {
            ...emptySales(),
            mode: hasWindow ? 'manter' : 'nenhuma',
            opensEventId: product.sales.opens_event_id ? String(product.sales.opens_event_id) : '',
            closesEventId: product.sales.closes_event_id ? String(product.sales.closes_event_id) : '',
        },
    }
}

/** The request body, or a message saying what to fix. */
function toInput(draft: Draft): ProductInput | string {
    const price = parsePrice(draft.price)
    if (price === null || price === undefined)
        return 'Informe o preço, por exemplo 45,00.'
    const memberPrice = parsePrice(draft.memberPrice)
    if (memberPrice === undefined)
        return 'O preço de sócio precisa ser um valor como 40,00 (ou ficar vazio).'
    const sizes = []
    for (const size of draft.sizes) {
        const sizePrice = parsePrice(size.price)
        const sizeMemberPrice = parsePrice(size.memberPrice)
        if (sizePrice === undefined || sizeMemberPrice === undefined)
            return `Confira os preços do tamanho ${size.label || 'sem nome'}.`
        sizes.push({ label: size.label.trim(), price_cents: size.custom ? sizePrice : null, member_price_cents: size.custom ? sizeMemberPrice : null })
    }

    let sales: SalesInput | undefined
    const window = draft.sales
    switch (window.mode) {
        case 'manter':
            sales = undefined
            break
        case 'nenhuma':
            sales = null
            break
        case 'criar':
            sales = {
                opens_at: toInstant(window.opensDay, window.opensTime),
                closes_at: window.closes ? toInstant(window.closesDay, window.closesTime) : null,
            }
            break
        case 'eventos':
            if (!window.opensEventId && !window.closesEventId)
                return 'Escolha a abertura ou o fechamento das vendas no calendário.'
            sales = {
                opens_event_id: window.opensEventId ? Number(window.opensEventId) : null,
                closes_event_id: window.closesEventId ? Number(window.closesEventId) : null,
            }
            break
    }

    return {
        name: draft.name,
        description: draft.description.trim() || null,
        category: draft.category,
        price_cents: price,
        member_price_cents: memberPrice,
        purchase_url: draft.purchaseUrl.trim() || null,
        status: draft.status,
        sold_out: draft.soldOut,
        sizes,
        items: draft.category === 'kit' || draft.items.length > 0 ? draft.items.map((item) => item.trim()) : [],
        ...(sales === undefined ? {} : { sales }),
    }
}

function Field({ title, hint, children }: { title: string, hint?: ReactNode, children: ReactNode }) {
    return (
        <section className="space-y-3 rounded-3xl border border-white/10 bg-zinc-950/60 p-4">
            <div>
                <h2 className="text-sm font-semibold text-zinc-100">{title}</h2>
                {hint ? <p className="mt-0.5 text-xs text-zinc-500">{hint}</p> : null}
            </div>
            {children}
        </section>
    )
}

interface PendingImage extends EditorImage {
    file: File
}

/** Creates (`/produtos/novo?entidade=`) or edits (`/produtos/:id/editar`) a product. */
export default function ProductFormPage() {
    const params = useParams()
    const productId = params.id ? Number(params.id) : null
    const [search] = useSearchParams()
    const navigate = useNavigate()

    const [owners, setOwners] = useState<CalendarOwnerOption[] | null>(null)
    const [ownerKey, setOwnerKey] = useState<string | null>(search.get('entidade'))
    const [product, setProduct] = useState<Product | null>(null)
    const [draft, setDraft] = useState<Draft | null>(productId === null ? emptyDraft() : null)
    const [pending, setPending] = useState<PendingImage[]>([])
    const [salesEvents, setSalesEvents] = useState<{ key: string, events: SalesEventOption[] } | null>(null)
    const [busy, setBusy] = useState(false)
    /** A notice handed over by the creation (photos that failed to upload). */
    const notice = (useLocation().state as { notice?: string } | null)?.notice ?? null
    const [error, setError] = useState<string | null>(notice)
    const [loadError, setLoadError] = useState<string | null>(null)
    const [confirmDelete, setConfirmDelete] = useState(false)

    useEffect(() => {
        let cancelled = false
        if (productId === null) {
            getProductOwners()
                .then((data) => !cancelled && setOwners(data))
                .catch(() => !cancelled && setOwners([]))
        } else {
            getProduct(productId)
                .then((data) => {
                    if (cancelled) return
                    if (!data.can_manage) {
                        setLoadError('Você não tem permissão para editar este produto.')
                        return
                    }
                    setProduct(data)
                    setDraft(draftOf(data))
                })
                .catch((caught) => !cancelled && setLoadError(productErrorMessage(caught, 'Não foi possível carregar o produto.')))
        }
        return () => {
            cancelled = true
        }
    }, [productId])

    const owner: CalendarOwnerOption | null = product?.owner
        ?? owners?.find((option) => ownerParam(option) === ownerKey)
        ?? owners?.[0]
        ?? null
    const currentOwnerKey = owner ? ownerParam(owner) : null

    useEffect(() => {
        if (!owner || !currentOwnerKey)
            return
        let cancelled = false
        getSalesEvents(owner)
            .then((events) => !cancelled && setSalesEvents({ key: currentOwnerKey, events }))
            .catch(() => !cancelled && setSalesEvents({ key: currentOwnerKey, events: [] }))
        return () => {
            cancelled = true
        }
        // `owner` is derived from `currentOwnerKey`.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [currentOwnerKey])

    // Object URLs of the photos picked before the product exists, released when leaving the page.
    const objectUrls = useRef(new Set<string>())
    useEffect(() => {
        const urls = objectUrls.current
        return () => urls.forEach((url) => URL.revokeObjectURL(url))
    }, [])

    if (loadError)
        return <main className="flex-1 p-4 md:p-8"><p className="mx-auto max-w-2xl rounded-2xl border border-red-900/60 bg-red-950/40 px-4 py-3 text-sm text-red-200">{loadError}</p></main>
    if (!draft || (productId === null && owners === null))
        return <main className="flex-1 p-4 md:p-8"><Loading /></main>
    if (productId === null && owners !== null && owners.length === 0) {
        return (
            <main className="flex-1 p-4 md:p-8">
                <p className="mx-auto max-w-2xl rounded-2xl border border-dashed border-white/10 px-4 py-10 text-center text-sm text-zinc-500">
                    Os produtos são criados pela presidência e pela diretoria de Produtos de cada entidade, e pelos DMs de cada time.
                </p>
            </main>
        )
    }

    const set = (changes: Partial<Draft>) => setDraft({ ...draft, ...changes })
    const backTo = owner ? `/produtos/gerenciar?entidade=${ownerParam(owner)}` : '/produtos/gerenciar'

    async function run(action: () => Promise<void>) {
        setBusy(true)
        setError(null)
        try {
            await action()
        } catch (caught) {
            setError(productErrorMessage(caught))
        } finally {
            setBusy(false)
        }
    }

    // --- Images: kept in the page before the product exists, sent right away when editing ---
    const editorImages: EditorImage[] = product
        ? product.images.map((image) => ({ key: String(image.id), src: uploadUrl(image.url) }))
        : pending

    function addImages(files: File[]) {
        if (!product) {
            const added = files.map((file) => ({ key: `${file.name}-${file.lastModified}-${Math.random()}`, src: URL.createObjectURL(file), file }))
            added.forEach((image) => objectUrls.current.add(image.src))
            setPending([...pending, ...added])
            return
        }
        void run(async () => {
            let updated = product
            for (const file of files) updated = await uploadProductImage(updated.id, file)
            setProduct(updated)
        })
    }

    function removeImage(index: number) {
        if (!product) {
            URL.revokeObjectURL(pending[index].src)
            objectUrls.current.delete(pending[index].src)
            setPending(pending.filter((_, position) => position !== index))
            return
        }
        void run(async () => setProduct(await deleteProductImage(product.id, product.images[index].id)))
    }

    function moveImage(index: number, delta: -1 | 1) {
        const swap = <T,>(list: T[]) => {
            const next = [...list]
            ;[next[index], next[index + delta]] = [next[index + delta], next[index]]
            return next
        }
        if (!product) {
            setPending(swap(pending))
            return
        }
        void run(async () => setProduct(await reorderProductImages(product.id, swap(product.images).map((image) => image.id))))
    }

    async function submit(event: FormEvent) {
        event.preventDefault()
        if (!draft || !owner) return
        const input = toInput(draft)
        if (typeof input === 'string') {
            setError(input)
            return
        }
        await run(async () => {
            if (product) {
                const saved = await updateProduct(product.id, input)
                navigate(`/produtos/${saved.id}`)
                return
            }
            const created = await createProduct({
                ...input,
                owner: owner.kind === 'team' ? { sports_team_id: owner.id } : { organization_id: owner.id },
            })
            try {
                for (const image of pending) await uploadProductImage(created.id, image.file)
            } catch (caught) {
                // The product exists: continue on its edit page, where the photos can be sent again.
                const notice = `O produto foi criado, mas nem todas as fotos foram enviadas. ${productErrorMessage(caught, '')} Envie de novo aqui.`
                navigate(`/produtos/${created.id}/editar`, { replace: true, state: { notice } })
                return
            }
            navigate(`/produtos/${created.id}`)
        })
    }

    const remove = () => run(async () => {
        if (!product) return
        await deleteProduct(product.id)
        navigate(backTo)
    })

    const events = salesEvents && salesEvents.key === currentOwnerKey ? salesEvents.events : null
    const showItems = draft.category === 'kit' || draft.items.length > 0

    return (
        <main className="flex-1 p-4 md:p-8">
            <form onSubmit={submit} className="mx-auto max-w-2xl space-y-4 pb-24">
                <Link to={product ? `/produtos/${product.id}` : backTo} className="inline-flex items-center gap-2 text-sm text-zinc-400 transition hover:text-zinc-200">
                    <span aria-hidden>←</span>
                    {product ? 'Ver produto' : 'Gerenciar produtos'}
                </Link>
                <h1 className="text-2xl font-semibold tracking-tight text-zinc-50">{product ? 'Editar produto' : 'Novo produto'}</h1>

                <Field title="Entidade">
                    {product || (owners?.length ?? 0) <= 1 ? (
                        owner ? (
                            <p className="flex items-center gap-2 text-sm text-zinc-200">
                                <OrganizationLogo organization={owner.organization} className="h-7 w-7" />
                                {ownerLabel(owner)}
                            </p>
                        ) : null
                    ) : (
                        <div className="flex flex-wrap gap-2">
                            {owners!.map((option) => (
                                <button
                                    key={ownerParam(option)}
                                    type="button"
                                    onClick={() => setOwnerKey(ownerParam(option))}
                                    className={`${CHIP} inline-flex items-center gap-2 ${currentOwnerKey === ownerParam(option) ? CHIP_ACTIVE : CHIP_IDLE}`}
                                >
                                    <OrganizationLogo organization={option.organization} className="h-5 w-5" />
                                    {ownerLabel(option)}
                                </button>
                            ))}
                        </div>
                    )}
                </Field>

                <Field title="Fotos" hint={product ? 'As alterações nas fotos são salvas na hora.' : undefined}>
                    <ImagesEditor images={editorImages} max={MAX_IMAGES} busy={busy} onAdd={addImages} onRemove={removeImage} onMove={moveImage} />
                </Field>

                <Field title="Produto">
                    <label className={LABEL_CLASS}>
                        Nome
                        <input value={draft.name} onChange={(event) => set({ name: event.target.value })} maxLength={120} required placeholder="Ex.: Moletom 2026" className={INPUT_CLASS} />
                    </label>
                    <div className="space-y-1">
                        <p className="text-xs font-medium text-zinc-400">Categoria</p>
                        <div className="flex flex-wrap gap-2">
                            {PRODUCT_CATEGORIES.map((category) => (
                                <button key={category} type="button" onClick={() => set({ category })} className={`${CHIP} ${draft.category === category ? CHIP_ACTIVE : CHIP_IDLE}`}>
                                    {CATEGORY_OPTION_LABELS[category]}
                                </button>
                            ))}
                        </div>
                    </div>
                    <label className={LABEL_CLASS}>
                        Descrição
                        <textarea value={draft.description} onChange={(event) => set({ description: event.target.value })} maxLength={2000} rows={4} placeholder="Material, cores, como retirar..." className={INPUT_CLASS} />
                    </label>
                </Field>

                <Field title="Preço" hint="O preço de sócio aparece na vitrine para quem é do ClubLEU. Por enquanto, a conferência de sócio fica com a entidade.">
                    <div className="grid grid-cols-2 gap-3">
                        <label className={LABEL_CLASS}>
                            Preço (R$)
                            <input value={draft.price} onChange={(event) => set({ price: event.target.value })} inputMode="decimal" required placeholder="45,00" className={INPUT_CLASS} />
                        </label>
                        <label className={LABEL_CLASS}>
                            Sócio ClubLEU (R$)
                            <input value={draft.memberPrice} onChange={(event) => set({ memberPrice: event.target.value })} inputMode="decimal" placeholder="Opcional" className={INPUT_CLASS} />
                        </label>
                    </div>
                </Field>

                <Field title="Tamanhos" hint="Opcional. Marque “Preço diferente” nos tamanhos que custam outro valor.">
                    <SizesEditor sizes={draft.sizes} onChange={(sizes) => set({ sizes })} />
                </Field>

                {showItems ? (
                    <Field title="O que vem no kit">
                        <div className="space-y-2">
                            {draft.items.map((item, index) => (
                                <div key={index} className="flex gap-2">
                                    <input
                                        value={item}
                                        onChange={(event) => set({ items: draft.items.map((current, position) => (position === index ? event.target.value : current)) })}
                                        maxLength={120}
                                        placeholder="Ex.: Moletom"
                                        aria-label={`Item ${index + 1}`}
                                        className={INPUT_CLASS}
                                    />
                                    <button type="button" onClick={() => set({ items: draft.items.filter((_, position) => position !== index) })} className="rounded-xl px-2 text-lg text-zinc-500 hover:bg-white/10 hover:text-red-300" aria-label="Remover item">
                                        ×
                                    </button>
                                </div>
                            ))}
                            <button type="button" onClick={() => set({ items: [...draft.items, ''] })} className="rounded-xl border border-white/10 px-3 py-1.5 text-xs text-zinc-300 transition hover:bg-white/10">
                                + Item
                            </button>
                        </div>
                    </Field>
                ) : null}

                <Field title="Onde comprar" hint="O botão “Comprar” leva para este link. Sem link, usa o da abertura das vendas no calendário.">
                    <input value={draft.purchaseUrl} onChange={(event) => set({ purchaseUrl: event.target.value })} type="url" inputMode="url" maxLength={500} placeholder="https://..." aria-label="Link de compra" className={INPUT_CLASS} />
                </Field>

                <Field title="Janela de vendas" hint="Opcional. Fica no calendário, e a vitrine mostra “abre em”, “aberta até” e “encerrada” pelas datas de lá.">
                    <SalesWindowFields value={draft.sales} onChange={(sales) => set({ sales })} current={product?.sales ?? null} events={events} />
                </Field>

                <Field title="Situação">
                    <div className="grid gap-2 sm:grid-cols-3">
                        {STATUS_OPTIONS.map((option) => (
                            <button
                                key={option.value}
                                type="button"
                                onClick={() => set({ status: option.value })}
                                className={`rounded-2xl border px-3 py-2 text-left transition ${draft.status === option.value ? 'border-red-500/60 bg-red-950/30' : 'border-white/10 hover:bg-white/5'}`}
                            >
                                <span className="block text-sm text-zinc-100">{option.label}</span>
                                <span className="block text-xs text-zinc-500">{option.hint}</span>
                            </button>
                        ))}
                    </div>
                    <label className="flex items-center gap-2 text-sm text-zinc-300">
                        <input type="checkbox" checked={draft.soldOut} onChange={(event) => set({ soldOut: event.target.checked })} className="accent-red-600" />
                        Esgotado
                    </label>
                </Field>

                {product ? (
                    <button type="button" onClick={() => setConfirmDelete(true)} disabled={busy} className="rounded-xl border border-red-900/60 px-4 py-2 text-sm text-red-300 transition hover:bg-red-950/50 disabled:opacity-50">
                        Excluir produto
                    </button>
                ) : null}

                <div className="fixed inset-x-0 bottom-0 z-10 border-t border-white/10 bg-black/80 px-4 py-3 backdrop-blur">
                    <div className="mx-auto flex max-w-2xl items-center gap-3">
                        {error ? <p className="min-w-0 flex-1 text-sm text-red-300">{error}</p> : <span className="flex-1" />}
                        <button type="submit" disabled={busy} className="shrink-0 rounded-xl bg-red-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-red-500 disabled:opacity-50">
                            {busy ? 'Salvando...' : product ? 'Salvar' : 'Criar produto'}
                        </button>
                    </div>
                </div>
            </form>

            {confirmDelete && product ? (
                <ConfirmDialog title="Excluir produto" confirmLabel="Excluir" danger busy={busy} onCancel={() => setConfirmDelete(false)} onConfirm={remove}>
                    <p>
                        <strong className="text-zinc-100">{product.name}</strong> e as fotos serão apagados. Para só tirar da vitrine e manter o histórico, use <strong className="text-zinc-100">Arquivado</strong>.
                        Os eventos de vendas continuam no calendário.
                    </p>
                </ConfirmDialog>
            ) : null}
        </main>
    )
}
