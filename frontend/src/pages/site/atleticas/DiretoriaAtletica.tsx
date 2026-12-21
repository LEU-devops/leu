import DiretoriaGrade from '../../../components/site/DiretoriaGrade'
import { EstadoAsync, EsqueletoCards, listaVazia } from '../../../components/ui'
import { textos } from '../../../content/textos'
import { useAsync } from '../../../hooks/useAsync'
import { listarDiretorias } from '../../../services/leu'

/** Same pattern as the LEU page, in a 5-column grid. Hidden when the atlética has no board registered. */
export default function DiretoriaAtletica({ sigla }: { sigla: string }) {
    const diretorias = useAsync(() => listarDiretorias(sigla), [sigla])
    if (listaVazia(diretorias)) return null
    // Boards whose members have no data yet do not show; no board left, no section.
    const comMembros = (diretorias.dados ?? []).filter((d) => d.membros.length > 0)
    if (diretorias.status === 'ok' && comMembros.length === 0) return null
    const ano = comMembros.length ? Math.max(...comMembros.map((d) => d.ano)) : null
    return (
        <section className="pt-14" aria-labelledby="diretoria-atletica-titulo">
            <h3 id="diretoria-atletica-titulo" className="m-0 mb-6">{textos.atleticas.ficha.diretoria(ano)}</h3>
            <EstadoAsync estado={diretorias} esqueleto={<EsqueletoCards quantidade={5} colunas={[2, 4, 5]} proporcao={1} />}>
                {() => <DiretoriaGrade diretorias={comMembros} colunas={[2, 4, 5]} nivel={4} />}
            </EstadoAsync>
        </section>
    )
}
