import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import Loading from '../../components/Loading'
import OrganizationLogo from '../../components/OrganizationLogo'
import ProductCover from '../../components/products/ProductCover'
import SaleBadge from '../../components/products/SaleBadge'
import { getManagedProducts, getProductOwners, productErrorMessage } from '../../services/products'
import type { CalendarOwnerOption } from '../../types/calendar'
import type { Product, ProductStatus } from '../../types/products'
import { ownerLabel } from '../../utils/calendar'
import { ownerParam, priceLabel, STATUS_LABELS } from '../../utils/products'

const CHIP = 'inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-full border px-3 py-1.5 text-sm transition'

const STATUS_STYLES: Record<ProductStatus, string> = {
    publicado: 'bg-emerald-950/60 text-emerald-300',
    rascunho: 'bg-amber-950/60 text-amber-300',
    arquivado: 'bg-zinc-800 text-zinc-400',
}

/**
 * Products of the organizations and teams the user manages (presidency and diretores de
 * Produtos; DMs for a team; the LEU presidency for all), drafts and archived included.
 */
export default function ManageProductsPage() {
    const [params, setParams] = useSearchParams()
    const [owners, setOwners] = useState<CalendarOwnerOption[] | null>(null)
    const [result, setResult] = useState<{ key: string, products: Product[] | null, error: string | null } | null>(null)

    useEffect(() => {
        let cancelled = false
        getProductOwners()
            .then((data) => !cancelled && setOwners(data))
            .catch(() => !cancelled && setOwners([]))
        return () => {
            cancelled = true
        }
    }, [])

    const owner = owners?.find((option) => ownerParam(option) === params.get('entidade')) ?? owners?.[0] ?? null
    const key = owner ? ownerParam(owner) : null

    useEffect(() => {
        if (!owner || !key)
            return
        let cancelled = false
        getManagedProducts(owner)
            .then((products) => !cancelled && setResult({ key, products, error: null }))
            .catch((caught) => !cancelled && setResult({ key, products: null, error: productErrorMessage(caught, 'Não foi possível carregar os produtos.') }))
        return () => {
            cancelled = true
        }
        // `owner` is derived from `key`.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [key])

    const current = result?.key === key ? result : null
    const groups: [string, Product[]][] = current?.products
        ? [
            ['Na vitrine', current.products.filter((product) => product.status === 'publicado')],
            ['Rascunhos', current.products.filter((product) => product.status === 'rascunho')],
            ['Arquivados', current.products.filter((product) => product.status === 'arquivado')],
        ]
        : []

    return (
        <main className="flex-1 space-y-5 p-4 md:p-8">
            <div className="mx-auto max-w-4xl space-y-3">
                <Link to="/produtos" className="inline-flex items-center gap-2 text-sm text-zinc-400 transition hover:text-zinc-200">
                    <span aria-hidden>←</span>
                    Vitrine
                </Link>
                <div className="flex flex-wrap items-end justify-between gap-3">
                    <div>
                        <h1 className="text-2xl font-semibold tracking-tight text-zinc-50">Gerenciar produtos</h1>
                        <p className="mt-1 text-sm text-zinc-400">O que fica na vitrine, com preços, fotos e a janela de vendas no calendário.</p>
                    </div>
                    {owner ? (
                        <Link
                            to={`/produtos/novo?entidade=${ownerParam(owner)}`}
                            className="rounded-xl bg-red-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-red-500"
                        >
                            + Novo produto
                        </Link>
                    ) : null}
                </div>
            </div>

            {owners === null ? <Loading /> : null}

            {owners !== null && owners.length === 0 ? (
                <p className="mx-auto max-w-4xl rounded-2xl border border-dashed border-white/10 px-4 py-10 text-center text-sm text-zinc-500">
                    Os produtos são gerenciados pela presidência e pela diretoria de Produtos de cada entidade, e pelos DMs de cada time.
                </p>
            ) : null}

            {owners !== null && owners.length > 1 ? (
                <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] md:mx-auto md:max-w-4xl md:flex-wrap md:px-0">
                    {owners.map((option) => (
                        <button
                            key={ownerParam(option)}
                            type="button"
                            onClick={() => setParams({ entidade: ownerParam(option) }, { replace: true })}
                            className={`${CHIP} ${key === ownerParam(option) ? 'border-red-500/60 bg-red-950/50 text-zinc-50' : 'border-white/10 text-zinc-300 hover:bg-white/5'}`}
                        >
                            <OrganizationLogo organization={option.organization} className="h-5 w-5" />
                            {ownerLabel(option)}
                        </button>
                    ))}
                </div>
            ) : null}

            {owner && !current ? <Loading /> : null}
            {current?.error ? <p className="mx-auto max-w-4xl rounded-2xl border border-red-900/60 bg-red-950/40 px-4 py-3 text-sm text-red-200">{current.error}</p> : null}

            {current?.products ? (
                <div className="mx-auto max-w-4xl space-y-6">
                    {current.products.length === 0 ? (
                        <p className="rounded-2xl border border-dashed border-white/10 px-4 py-10 text-center text-sm text-zinc-500">
                            {owner ? `${ownerLabel(owner)} ainda não tem produtos.` : ''}
                        </p>
                    ) : null}
                    {groups.filter(([, products]) => products.length > 0).map(([title, products]) => (
                        <section key={title} className="space-y-2">
                            <h2 className="text-xs font-semibold uppercase tracking-[0.3em] text-zinc-500">{title}</h2>
                            <ul className="divide-y divide-white/5 overflow-hidden rounded-3xl border border-white/10 bg-zinc-950/60">
                                {products.map((product) => (
                                    <li key={product.id}>
                                        <Link to={`/produtos/${product.id}/editar`} className="flex items-center gap-3 p-3 transition hover:bg-white/5">
                                            <div className="h-14 w-14 shrink-0 overflow-hidden rounded-2xl bg-zinc-900">
                                                <ProductCover product={product} />
                                            </div>
                                            <div className="min-w-0 flex-1 space-y-1">
                                                <p className="truncate text-sm font-semibold text-zinc-100">{product.name}</p>
                                                <div className="flex flex-wrap items-center gap-1.5">
                                                    <span className={`rounded-full px-2 py-0.5 text-[11px] font-medium ${STATUS_STYLES[product.status]}`}>{STATUS_LABELS[product.status]}</span>
                                                    {product.status !== 'arquivado' ? <SaleBadge product={product} short className="!px-2 !text-[11px]" /> : null}
                                                </div>
                                            </div>
                                            <p className="shrink-0 text-right text-sm text-zinc-300">{priceLabel(product)}</p>
                                        </Link>
                                    </li>
                                ))}
                            </ul>
                        </section>
                    ))}
                </div>
            ) : null}
        </main>
    )
}
