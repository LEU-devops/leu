import { useState } from 'react'
import { uploadUrl } from '../services/organizations'
import type { OrganizationIdentity } from '../types/organizations'

interface Props {
    organization: Pick<OrganizationIdentity, 'short_name' | 'logo_url'>
    /** Overrides the stored logo, e.g. with a local preview (object URL) before upload. */
    src?: string | null
    className?: string
}

/**
 * Uploaded logo when there is one, else the bundled `public/logos/{short_name}.webp`,
 * else the first letters of the sigla.
 */
export default function OrganizationLogo({ organization, src, className = 'h-14 w-14' }: Props) {
    const candidate = src !== undefined
        ? src
        : organization.logo_url ? uploadUrl(organization.logo_url) : `/logos/${organization.short_name}.webp`
    const [failedSrc, setFailedSrc] = useState<string | null>(null)

    if (!candidate || failedSrc === candidate) {
        return (
            <span className={`${className} inline-flex shrink-0 items-center justify-center rounded-card-sm border border-leu-gray-400 bg-leu-gray-100 text-xs font-semibold text-leu-gray-700`}>
                {organization.short_name.slice(0, 3).toUpperCase()}
            </span>
        )
    }

    return (
        <img
            src={candidate}
            alt={`Logo ${organization.short_name}`}
            className={`${className} shrink-0 rounded-card-sm border border-leu-gray-200 bg-leu-gray-100 object-contain p-1`}
            onError={() => setFailedSrc(candidate)}
        />
    )
}
