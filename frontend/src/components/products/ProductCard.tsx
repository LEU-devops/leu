import { Link } from 'react-router-dom'
import type { Product } from '../../types/products'
import { ownerLabel } from '../../utils/calendar'
import { formatPrice, isOver, priceLabel } from '../../utils/products'
import ProductCover from './ProductCover'
import SaleBadge from './SaleBadge'

/** A product in the showcase grid: cover, owner, name, prices (ClubLEU included) and where the sales stand. */
export default function ProductCard({ product }: { product: Product }) {
    const over = isOver(product.sales.state)
    const accent = product.owner.organization.accent_color

    return (
        <Link
            to={`/produtos/${product.id}`}
            className="group flex h-full flex-col overflow-hidden rounded-3xl border border-white/10 bg-zinc-950/60 shadow-lg shadow-black/30 transition hover:-translate-y-0.5 hover:border-white/25"
        >
            <div className={`relative aspect-square overflow-hidden bg-zinc-900 ${over ? 'opacity-60 grayscale-[40%]' : ''}`}>
                <ProductCover product={product} className="transition duration-500 group-hover:scale-105" />
                <SaleBadge product={product} short className="absolute left-2 top-2 shadow-md shadow-black/40" />
            </div>
            <div className="flex flex-1 flex-col gap-1 p-3">
                <p className="truncate text-[11px] font-semibold uppercase tracking-[0.15em] text-zinc-500" style={{ color: accent ?? undefined }}>
                    {ownerLabel(product.owner)}
                </p>
                <p className="line-clamp-2 text-sm font-semibold leading-snug text-zinc-100">{product.name}</p>
                <div className="mt-auto pt-1">
                    <p className="text-sm text-zinc-200">{priceLabel(product)}</p>
                    {product.price.member_min_cents !== null ? (
                        <p className="text-xs text-amber-300/90">
                            Sócio ClubLEU {product.price.min_cents === product.price.max_cents ? '' : 'a partir de '}
                            {formatPrice(product.price.member_min_cents)}
                        </p>
                    ) : null}
                </div>
            </div>
        </Link>
    )
}
