import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import Loading from '../../components/Loading'
import OrganizationLogo from '../../components/OrganizationLogo'
import ProductGallery from '../../components/products/ProductGallery'
import SaleBadge from '../../components/products/SaleBadge'
import { getProduct, productErrorMessage } from '../../services/products'
import type { Product } from '../../types/products'
import { ownerLabel } from '../../utils/calendar'
import { calendarEventPath, CATEGORY_OPTION_LABELS, formatPrice, STATUS_LABELS } from '../../utils/products'

function ownerPath(product: Product): string {
    return product.owner.kind === 'team' ? `/times/${product.owner.id}` : `/entidades/${product.owner.id}`
}

/** Prices of the product: one line, or one per size when the sizes cost different amounts. */
function Prices({ product }: { product: Product }) {
    const varies = product.sizes.some((size) => size.price_cents !== null || size.member_price_cents !== null)
    if (!varies) {
        return (
            <div>
                <p className="text-3xl font-semibold tracking-tight text-zinc-50">{formatPrice(product.price_cents)}</p>
                {product.member_price_cents !== null ? (
                    <p className="mt-1 text-sm text-amber-300">Sócio ClubLEU: {formatPrice(product.member_price_cents)}</p>
                ) : null}
            </div>
        )
    }
    return (
        <table className="w-full text-sm">
            <thead>
                <tr className="text-left text-xs text-zinc-500">
                    <th className="py-1 font-medium">Tamanho</th>
                    <th className="py-1 font-medium">Preço</th>
                    {product.price.member_min_cents !== null ? <th className="py-1 font-medium text-amber-300/80">Sócio ClubLEU</th> : null}
                </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
                {product.sizes.map((size) => {
                    const member = size.member_price_cents ?? product.member_price_cents
                    return (
                        <tr key={size.label}>
                            <td className="py-1.5 text-zinc-300">{size.label}</td>
                            <td className="py-1.5 text-zinc-100">{formatPrice(size.price_cents ?? product.price_cents)}</td>
                            {product.price.member_min_cents !== null ? (
                                <td className="py-1.5 text-amber-300">{member !== null ? formatPrice(member) : '—'}</td>
                            ) : null}
                        </tr>
                    )
                })}
            </tbody>
        </table>
    )
}

export default function ProductPage() {
    const id = Number(useParams().id)
    const [product, setProduct] = useState<Product | null>(null)
    const [error, setError] = useState<string | null>(null)

    useEffect(() => {
        let cancelled = false
        getProduct(id)
            .then((data) => !cancelled && setProduct(data))
            .catch((caught) => !cancelled && setError(productErrorMessage(caught, 'Não foi possível carregar o produto.')))
        return () => {
            cancelled = true
        }
    }, [id])

    const accent = product?.owner.organization.accent_color ?? null
    const { sales } = product ?? { sales: null }
    const sizesWithoutOwnPrices = product !== null && product.sizes.length > 0
        && product.sizes.every((size) => size.price_cents === null && size.member_price_cents === null)

    return (
        <main className="flex-1 space-y-4 p-4 md:p-8">
            <Link to="/produtos" className="inline-flex items-center gap-2 text-sm text-zinc-400 transition hover:text-zinc-200">
                <span aria-hidden>←</span>
                Produtos
            </Link>

            {!product && !error ? <Loading /> : null}
            {error ? <p className="rounded-2xl border border-red-900/60 bg-red-950/40 px-4 py-3 text-sm text-red-200">{error}</p> : null}

            {product && sales ? (
                <div className="mx-auto grid max-w-5xl gap-6 md:grid-cols-2 md:gap-10">
                    <ProductGallery product={product} />

                    <div className="space-y-5">
                        {product.status !== 'publicado' ? (
                            <p className="rounded-2xl border border-amber-900/60 bg-amber-950/30 px-4 py-2 text-sm text-amber-200">
                                {STATUS_LABELS[product.status]}: só a gestão vê este produto.
                            </p>
                        ) : null}

                        <div className="space-y-2">
                            <Link to={ownerPath(product)} className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-zinc-400 hover:text-zinc-200" style={{ color: accent ?? undefined }}>
                                <OrganizationLogo organization={product.owner.organization} className="h-6 w-6" />
                                {ownerLabel(product.owner)}
                            </Link>
                            <h1 className="text-2xl font-semibold tracking-tight text-zinc-50 md:text-3xl">{product.name}</h1>
                            <div className="flex flex-wrap items-center gap-2">
                                <SaleBadge product={product} />
                                <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-xs text-zinc-300">{CATEGORY_OPTION_LABELS[product.category]}</span>
                            </div>
                        </div>

                        <Prices product={product} />

                        {sizesWithoutOwnPrices ? (
                            <div className="space-y-2">
                                <p className="text-xs font-medium text-zinc-500">Tamanhos</p>
                                <div className="flex flex-wrap gap-2">
                                    {product.sizes.map((size) => (
                                        <span key={size.label} className="min-w-10 rounded-xl border border-white/15 px-3 py-1.5 text-center text-sm text-zinc-200">{size.label}</span>
                                    ))}
                                </div>
                            </div>
                        ) : null}

                        {product.items.length > 0 ? (
                            <div className="space-y-2">
                                <p className="text-xs font-medium text-zinc-500">O kit vem com</p>
                                <ul className="space-y-1 text-sm text-zinc-200">
                                    {product.items.map((item, position) => (
                                        <li key={position} className="flex gap-2"><span className="text-zinc-500">•</span>{item}</li>
                                    ))}
                                </ul>
                            </div>
                        ) : null}

                        {product.description ? <p className="whitespace-pre-line text-sm leading-relaxed text-zinc-300">{product.description}</p> : null}

                        <div className="space-y-3 rounded-3xl border border-white/10 bg-white/[0.03] p-4">
                            {sales.can_buy && product.buy_url ? (
                                <>
                                    <a
                                        href={product.buy_url}
                                        target="_blank"
                                        rel="noreferrer"
                                        className="block rounded-2xl bg-red-600 px-4 py-3 text-center text-base font-semibold text-white transition hover:bg-red-500"
                                    >
                                        Comprar
                                    </a>
                                    <p className="text-center text-xs text-zinc-500">A compra é feita no site de vendas da {product.owner.organization.name}.</p>
                                </>
                            ) : (
                                <p className="text-center text-sm text-zinc-400">
                                    {sales.state === 'em_breve' ? 'O link de compra aparece aqui quando as vendas abrirem.'
                                        : sales.can_buy ? 'Procure a gestão para comprar.'
                                            : 'As vendas deste produto não estão abertas.'}
                                </p>
                            )}
                            {sales.opens_event_id !== null || sales.closes_event_id !== null ? (
                                <div className="flex flex-wrap justify-center gap-x-4 gap-y-1 text-xs">
                                    {sales.opens_event_id !== null && sales.opens_at ? (
                                        <Link to={calendarEventPath(sales.opens_event_id, sales.opens_at)} className="text-red-300 underline-offset-2 hover:underline">
                                            Abertura no calendário
                                        </Link>
                                    ) : null}
                                    {sales.closes_event_id !== null && sales.closes_at ? (
                                        <Link to={calendarEventPath(sales.closes_event_id, sales.closes_at)} className="text-red-300 underline-offset-2 hover:underline">
                                            Fechamento no calendário
                                        </Link>
                                    ) : null}
                                </div>
                            ) : null}
                        </div>

                        {product.member_price_cents !== null || product.price.member_min_cents !== null ? (
                            <p className="text-xs text-zinc-500">
                                O preço de sócio vale para quem é do ClubLEU. Confira as condições com a {product.owner.organization.name}.
                            </p>
                        ) : null}

                        {product.can_manage ? (
                            <Link
                                to={`/produtos/${product.id}/editar`}
                                className="inline-block rounded-xl border border-white/15 px-4 py-2 text-sm font-medium text-zinc-100 transition hover:bg-white/10"
                            >
                                Editar produto
                            </Link>
                        ) : null}
                    </div>
                </div>
            ) : null}
        </main>
    )
}
