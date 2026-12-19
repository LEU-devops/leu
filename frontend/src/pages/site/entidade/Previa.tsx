import { formatarCurso } from '../../../lib/formato'
import type { OrganizationIdentity } from '../../../types/organizations'
import { organizationBackground, textColorOn } from '../../../utils/gradient'
import { EscudoEntidade } from '../gestao/CabecalhoGestao'

/** The draft in the entity's colours, as in the top of its public page. */
export default function Previa({ entidade }: { entidade: OrganizationIdentity }) {
    const { short_name: sigla, name, courses, gradient, accent_color: destaque } = entidade
    return (
        <section aria-label="Prévia" className="flex flex-col gap-2.5">
            <p className="m-0 text-sm font-bold">Prévia</p>
            <div
                className="box-border flex items-center gap-4 rounded-card border-b-6 p-5 leu-md:flex-col leu-md:items-start"
                style={{ background: organizationBackground(gradient), color: textColorOn(gradient), borderColor: destaque ?? 'transparent' }}
            >
                <EscudoEntidade entidade={entidade} tamanho={88} />
                <div className="min-w-0">
                    <p className="m-0 mb-1 text-label font-bold tracking-label uppercase opacity-85">{sigla}</p>
                    <p className="m-0 font-display text-xl leading-tight wrap-anywhere">{name}</p>
                    {courses.length > 0 && <p className="m-0 mt-2 text-sm font-semibold opacity-90">{courses.map(formatarCurso).join(' · ')}</p>}
                </div>
            </div>
        </section>
    )
}
