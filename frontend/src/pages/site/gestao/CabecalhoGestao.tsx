import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import EscudoAtletica from '../../../components/site/EscudoAtletica'
import { uploadUrl } from '../../../services/organizations'
import type { OrganizationIdentity } from '../../../types/organizations'
import { organizationBackground, textColorOn } from '../../../utils/gradient'

export function EscudoEntidade({ entidade: { short_name: sigla, logo_url: logo }, tamanho }: { entidade: OrganizationIdentity; tamanho: number }) {
    // logos/LEU.webp has a black square behind it, which does not fit the white circle.
    const padrao = sigla === 'LEU' ? '/LEU/preto_transparente.webp' : `/logos/${sigla}.webp`
    // A file chosen but not uploaded yet comes as a blob: URL.
    const url = !logo ? padrao : logo.startsWith('blob:') ? logo : uploadUrl(logo)
    return <EscudoAtletica key={url} atletica={{ sigla, escudo: { url, alt: '' } }} tamanho={tamanho} decorativo className="border-0" />
}

/**
 * Slim header of the management pages. They are tools, not showcase pages, so the title leaves the
 * screen to the content. With an entity, it wears the entity's colours; `voltar` links back to the list.
 */
export default function CabecalhoGestao({ titulo, detalhe, entidade, voltar }: { titulo: string; detalhe: ReactNode; entidade?: OrganizationIdentity; voltar?: string }) {
    return (
        <header
            className="on-dark bg-leu-graphite text-leu-paper"
            style={entidade && { background: organizationBackground(entidade.gradient), color: textColorOn(entidade.gradient) }}
        >
            <div className="container-site flex items-center gap-3 py-3 sm:gap-4">
                {voltar && (
                    <Link to={voltar} aria-label="Voltar para as entidades" className="-ml-3 inline-flex size-(--tap-min) shrink-0 items-center justify-center text-2xl hover:opacity-70">
                        <span aria-hidden="true">←</span>
                    </Link>
                )}
                {entidade && <EscudoEntidade entidade={entidade} tamanho={48} />}
                <div className="min-w-0">
                    <h1 className="text-xl sm:text-2xl">{titulo}</h1>
                    <p className="m-0 mt-0.5 truncate text-sm opacity-90">{detalhe}</p>
                </div>
            </div>
        </header>
    )
}
