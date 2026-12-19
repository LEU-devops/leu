import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import type { OrganizationIdentity } from '../../../types/organizations'
import { organizationBackground, textColorOn } from '../../../utils/gradient'
import { EscudoEntidade } from './CabecalhoGestao'

/** Card in the entity's own visual identity: gradient, accent colour and logo. */
export default function CardEntidade({ entidade, para, children }: { entidade: OrganizationIdentity; para: string; children?: ReactNode }) {
    const { short_name: sigla, name, gradient, accent_color: destaque } = entidade
    return (
        <Link
            to={para}
            className="box-border flex h-full flex-col gap-3 rounded-card border-b-6 p-5 transition-transform duration-160 ease-leu hover:-translate-y-1"
            style={{ background: organizationBackground(gradient), color: textColorOn(gradient), borderColor: destaque ?? 'transparent' }}
        >
            <span className="flex items-center gap-4">
                <EscudoEntidade entidade={entidade} tamanho={72} />
                <h2 className="min-w-0 text-2xl wrap-break-word">{sigla}</h2>
            </span>
            <span className="text-sm">{name}</span>
            {children}
        </Link>
    )
}
