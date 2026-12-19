import { EstadoAsync } from '../../../components/ui'
import { rotasConta } from '../../../config/navegacao'
import { textos } from '../../../content/textos'
import { useAsync } from '../../../hooks/useAsync'
import { usePageMeta } from '../../../hooks/usePageMeta'
import { getManagedOrganizations } from '../../../services/organizations'
import type { OrganizationHierarchy, OrganizationRole } from '../../../types/organizations'
import CabecalhoGestao from './CabecalhoGestao'
import CardEntidade from './CardEntidade'

const { titulo, descricao } = textos.paginas.gestao

function nomes({ members }: OrganizationHierarchy, cargo: OrganizationRole): string {
    return members.filter((membro) => membro.role === cargo).map((membro) => membro.name).join(', ') || 'Sem registro'
}

/** Entities whose gestão the person can edit: their own, or all of them for the LEU's presidency and secretaries. */
export default function GestaoPage() {
    usePageMeta(titulo, descricao)
    const entidades = useAsync(getManagedOrganizations, [])

    return (
        <>
            <CabecalhoGestao titulo={titulo} detalhe="Escolha uma entidade" />
            <section className="min-h-[70vh] bg-leu-gray-100 py-6">
                <div className="container-site">
                    <EstadoAsync estado={entidades} mensagemVazio="Você não gerencia a gestão de nenhuma entidade.">
                        {(lista) => (
                            <ul className="m-0 grid list-none gap-4 p-0 sm:grid-cols-2 leu-md:grid-cols-3">
                                {lista.map((entidade) => (
                                    <li key={entidade.id}>
                                        <CardEntidade entidade={entidade} para={`${rotasConta.gestao}/${entidade.id}`}>
                                            <dl className="m-0 mt-auto grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 text-sm [&_dd]:m-0 [&_dt]:font-bold">
                                                <dt>Presidente</dt><dd>{nomes(entidade, 'presidente')}</dd>
                                                <dt>Vice</dt><dd>{nomes(entidade, 'vice')}</dd>
                                            </dl>
                                        </CardEntidade>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </EstadoAsync>
                </div>
            </section>
        </>
    )
}
