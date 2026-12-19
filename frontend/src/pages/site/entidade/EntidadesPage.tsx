import { Navigate } from 'react-router-dom'
import { EstadoAsync } from '../../../components/ui'
import { rotasConta } from '../../../config/navegacao'
import { textos } from '../../../content/textos'
import { useAsync } from '../../../hooks/useAsync'
import { usePageMeta } from '../../../hooks/usePageMeta'
import { getEditableOrganizations } from '../../../services/organizations'
import type { OrganizationIdentity, OrganizationKind } from '../../../types/organizations'
import CabecalhoGestao from '../gestao/CabecalhoGestao'
import CardEntidade from '../gestao/CardEntidade'

const { titulo, descricao } = textos.paginas.entidade

const GRUPOS: { kind: OrganizationKind; titulo: string }[] = [
    { kind: 'leu', titulo: 'Liga' },
    { kind: 'atletica', titulo: 'Atléticas' },
    { kind: 'externa', titulo: 'Convidadas' },
]

/**
 * The menu has a single "Gerenciar entidade" item for everyone. Who edits one entity goes straight
 * to it; who edits several (the LEU's presidency and Marketing) chooses here.
 */
export default function EntidadesPage() {
    usePageMeta(titulo, descricao)
    const entidades = useAsync(getEditableOrganizations, [])

    return (
        <EstadoAsync estado={entidades} mensagemVazio="Você não pode editar nenhuma entidade.">
            {(lista) => (lista.length === 1 ? <Navigate to={`${rotasConta.entidade}/${lista[0].id}`} replace /> : <Escolha entidades={lista} />)}
        </EstadoAsync>
    )
}

function Escolha({ entidades }: { entidades: OrganizationIdentity[] }) {
    return (
        <>
            <CabecalhoGestao titulo={titulo} detalhe="Escolha uma entidade" />
            <div className="min-h-[70vh] bg-leu-gray-100 py-6">
                <div className="container-site flex flex-col gap-6">
                    {GRUPOS.map(({ kind, titulo: grupo }) => {
                        const doGrupo = entidades.filter((entidade) => entidade.kind === kind)
                        return doGrupo.length > 0 && (
                            <section key={kind} aria-labelledby={`grupo-${kind}`}>
                                <h2 id={`grupo-${kind}`} className="mb-3 text-base">{grupo}</h2>
                                <ul className="m-0 grid list-none gap-4 p-0 sm:grid-cols-2 leu-md:grid-cols-3">
                                    {doGrupo.map((entidade) => (
                                        <li key={entidade.id}><CardEntidade entidade={entidade} para={`${rotasConta.entidade}/${entidade.id}`} /></li>
                                    ))}
                                </ul>
                            </section>
                        )
                    })}
                </div>
            </div>
        </>
    )
}
