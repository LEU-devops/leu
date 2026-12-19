import { useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import Loading from '../../components/Loading'
import ProductCard from '../../components/products/ProductCard'
import { getProductOwners, getProducts } from '../../services/products'
import type { CalendarOwnerOption } from '../../types/calendar'
import { PRODUCT_CATEGORIES, type Product, type ProductCategory } from '../../types/products'
import { organizationColor, ownerLabel } from '../../utils/calendar'
import { CATEGORY_LABELS, isOver, ownerParam } from '../../utils/products'

const CHIP = 'shrink-0 whitespace-nowrap rounded-full border px-3 py-1.5 text-sm transition'
const CHIP_IDLE = 'border-white/10 text-zinc-300 hover:bg-white/5'
const CHIP_ACTIVE = 'border-red-500/60 bg-red-950/50 text-zinc-50'

function ProductGrid({ products }: { products: Product[] }) {
    return (
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
            {products.map((product) => (
                <li key={product.id}>
                    <ProductCard product={product} />
                </li>
            ))}
        </ul>
    )
}

/** The showcase: every published product of the LEU, the AAAs and the teams, filtered by owner and category. */
export default function ProductsPage() {
    const [params, setParams] = useSearchParams()
    const [products, setProducts] = useState<Product[] | null>(null)
    const [error, setError] = useState<string | null>(null)
    const [managesProducts, setManagesProducts] = useState(false)

    useEffect(() => {
        let cancelled = false
        getProducts()
            .then((data) => !cancelled && setProducts(data))
            .catch(() => !cancelled && setError('Não foi possível carregar os produtos.'))
        getProductOwners()
            .then((owners) => !cancelled && setManagesProducts(owners.length > 0))
            .catch(() => undefined)
        return () => {
            cancelled = true
        }
    }, [])

    const selectedOwner = params.get('entidade')
    const selectedCategory = PRODUCT_CATEGORIES.find((category) => category === params.get('categoria')) ?? null

    function select(key: string, value: string | null) {
        setParams((current) => {
            const next = new URLSearchParams(current)
            if (value === null) next.delete(key)
            else next.set(key, value)
            return next
        }, { replace: true })
    }

    /** Owners with products, in the showcase's order (LEU, the user's AAA and teams first). */
    const owners = useMemo(() => {
        const seen = new Map<string, CalendarOwnerOption>()
        for (const product of products ?? [])
            if (!seen.has(ownerParam(product.owner))) seen.set(ownerParam(product.owner), product.owner)
        return [...seen.values()]
    }, [products])

    const categories = useMemo(
        () => PRODUCT_CATEGORIES.filter((category) => products?.some((product) => product.category === category)),
        [products],
    )

    const shown = (products ?? []).filter((product) =>
        (selectedOwner === null || ownerParam(product.owner) === selectedOwner)
        && (selectedCategory === null || product.category === selectedCategory))
    const active = shown.filter((product) => !isOver(product.sales.state))
    const over = shown.filter((product) => isOver(product.sales.state))

    return (
        <main className="flex-1 space-y-5 p-4 md:p-8">
            <div className="mx-auto flex max-w-7xl flex-wrap items-end justify-between gap-3">
                <div className="min-w-0">
                    <h1 className="text-2xl font-semibold tracking-tight text-zinc-50">Produtos</h1>
                    <p className="mt-1 text-sm text-zinc-400">
                        Da LEU, das atléticas e dos times. A compra é feita no site de cada entidade.
                    </p>
                </div>
                {managesProducts ? (
                    <Link to="/produtos/gerenciar" className="rounded-xl border border-white/15 bg-black/30 px-4 py-2 text-sm font-medium text-zinc-100 transition hover:bg-white/10">
                        Gerenciar produtos
                    </Link>
                ) : null}
            </div>

            {products === null && !error ? <Loading /> : null}
            {error ? <p className="mx-auto max-w-7xl rounded-2xl border border-red-900/60 bg-red-950/40 px-4 py-3 text-sm text-red-200">{error}</p> : null}

            {products !== null ? (
                <div className="mx-auto max-w-7xl space-y-6">
                    {owners.length > 1 || categories.length > 1 ? (
                        <div className="space-y-2">
                            {owners.length > 1 ? (
                                <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] md:mx-0 md:flex-wrap md:px-0">
                                    <button type="button" className={`${CHIP} ${selectedOwner === null ? CHIP_ACTIVE : CHIP_IDLE}`} onClick={() => select('entidade', null)}>
                                        Todas
                                    </button>
                                    {owners.map((owner) => (
                                        <button
                                            key={ownerParam(owner)}
                                            type="button"
                                            className={`${CHIP} ${selectedOwner === ownerParam(owner) ? CHIP_ACTIVE : CHIP_IDLE} inline-flex items-center gap-2`}
                                            onClick={() => select('entidade', selectedOwner === ownerParam(owner) ? null : ownerParam(owner))}
                                        >
                                            <span className="h-2 w-2 rounded-full" style={{ backgroundColor: organizationColor(owner.organization) }} />
                                            {ownerLabel(owner)}
                                        </button>
                                    ))}
                                </div>
                            ) : null}
                            {categories.length > 1 ? (
                                <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] md:mx-0 md:flex-wrap md:px-0">
                                    {categories.map((category: ProductCategory) => (
                                        <button
                                            key={category}
                                            type="button"
                                            className={`${CHIP} ${selectedCategory === category ? CHIP_ACTIVE : CHIP_IDLE}`}
                                            onClick={() => select('categoria', selectedCategory === category ? null : category)}
                                        >
                                            {CATEGORY_LABELS[category]}
                                        </button>
                                    ))}
                                </div>
                            ) : null}
                        </div>
                    ) : null}

                    {shown.length === 0 ? (
                        <p className="rounded-2xl border border-dashed border-white/10 px-4 py-10 text-center text-sm text-zinc-500">
                            {products.length === 0 ? 'Ainda não há produtos na vitrine.' : 'Nenhum produto com esses filtros.'}
                        </p>
                    ) : null}

                    {active.length > 0 ? <ProductGrid products={active} /> : null}

                    {over.length > 0 ? (
                        <section className="space-y-3">
                            <h2 className="text-xs font-semibold uppercase tracking-[0.3em] text-zinc-500">Vendas encerradas</h2>
                            <ProductGrid products={over} />
                        </section>
                    ) : null}
                </div>
            ) : null}
        </main>
    )
}
