import { useState } from 'react'
import { uploadUrl } from '../../services/organizations'
import type { Product } from '../../types/products'
import { organizationBackground } from '../../utils/gradient'
import OrganizationLogo from '../OrganizationLogo'

interface Props {
    product: Pick<Product, 'name' | 'images' | 'owner'>
    className?: string
}

/** The product's cover photo, or the owner's colors and logo when it has none (or it fails to load). */
export default function ProductCover({ product, className = '' }: Props) {
    const cover = product.images[0]?.url ?? null
    const [failed, setFailed] = useState<string | null>(null)

    if (cover && failed !== cover) {
        return (
            <img
                src={uploadUrl(cover)}
                alt={product.name}
                loading="lazy"
                onError={() => setFailed(cover)}
                className={`h-full w-full object-cover ${className}`}
            />
        )
    }

    return (
        <div
            className={`flex h-full w-full items-center justify-center ${className}`}
            style={{ backgroundImage: organizationBackground(product.owner.organization.gradient) }}
            aria-label={product.name}
        >
            <OrganizationLogo organization={product.owner.organization} className="h-1/3 w-1/3 max-h-20 max-w-20 opacity-80" />
        </div>
    )
}
