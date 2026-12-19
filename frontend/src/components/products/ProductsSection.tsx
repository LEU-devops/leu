import { useEffect, useState, type ReactNode } from 'react'
import { getProducts, type ProductFilters } from '../../services/products'
import type { Product } from '../../types/products'
import ProductCard from './ProductCard'

interface Props {
    filters: ProductFilters
    /** Rendered above the grid (e.g. the page's section heading), only when there are products. */
    heading: ReactNode
    /** Narrower grid, for sheets and side panels. */
    compact?: boolean
}

/** Published products matching `filters` (an entity's, a team's, a calendar event's); nothing when there are none. */
export default function ProductsSection({ filters, heading, compact = false }: Props) {
    const key = JSON.stringify(filters)
    const [result, setResult] = useState<{ key: string, products: Product[] } | null>(null)

    useEffect(() => {
        let cancelled = false
        getProducts(JSON.parse(key) as ProductFilters)
            .then((products) => !cancelled && setResult({ key, products }))
            .catch(() => !cancelled && setResult({ key, products: [] }))
        return () => {
            cancelled = true
        }
    }, [key])

    const products = result?.key === key ? result.products : []
    if (products.length === 0)
        return null

    return (
        <section className="space-y-4">
            {heading}
            <ul className={compact ? 'grid grid-cols-2 gap-3' : 'grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4'}>
                {products.map((product) => (
                    <li key={product.id}>
                        <ProductCard product={product} />
                    </li>
                ))}
            </ul>
        </section>
    )
}
