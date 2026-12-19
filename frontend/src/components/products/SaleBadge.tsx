import type { Product } from '../../types/products'
import { SALE_STATE_STYLES, saleLabel } from '../../utils/products'

/** "Vendas abertas até 28/11 às 23:59", "Esgotado"... in the state's colors; `short` for cards. */
export default function SaleBadge({ product, short = false, className = '' }: { product: Pick<Product, 'sales'>, short?: boolean, className?: string }) {
    return (
        <span className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-medium ${SALE_STATE_STYLES[product.sales.state]} ${className}`}>
            {saleLabel(product, short)}
        </span>
    )
}
