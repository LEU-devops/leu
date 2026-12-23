import Secao from '../../../components/site/Secao'
import { useAsync } from '../../../hooks/useAsync'
import { listarTimes } from '../../../services/leu'
import { Ano, CabecalhoEvento, Colocacao, ComoFunciona, CorpoEvento, RodapeFonte } from './componentes'
import type { Campeonato } from './dados'
import NomeDoTime from './ResultadoComLink'

/** One page for every championship the LEU plays, built from data/eventos.json. */
export default function PaginaCampeonato({ campeonato }: { campeonato: Campeonato }) {
    const times = useAsync(listarTimes, []).dados ?? []
    const nomes = [...new Set(campeonato.resultados.map((r) => r.time))]
    const ordenar = (a: number | null, b: number | null) => (a === null ? 1 : 0) - (b === null ? 1 : 0) || (b ?? 0) - (a ?? 0)
    return (
        <>
            <CabecalhoEvento nome={campeonato.nome} logo={campeonato.slug === 'ndu' ? '/eventos/ndu.webp' : undefined} organizacao={campeonato.organizacao} />
            <CorpoEvento>
                <ComoFunciona texto={campeonato.comoFunciona} />
                {campeonato.geral && campeonato.geral.length > 0 && (
                    <Secao titulo="Colocação geral da LEU" id="geral">
                        <ul className="m-0 grid list-none gap-1 p-0">
                            {[...campeonato.geral].sort((a, b) => b.ano - a.ano).map((g) => (
                                <li key={g.ano}><span className="num mr-3 font-semibold">{g.ano}</span><Colocacao texto={g.colocacao} /></li>
                            ))}
                        </ul>
                    </Secao>
                )}
                <Secao titulo="Resultados por time" id="resultados">
                    <div className="grid gap-8">
                        {nomes.map((nome) => (
                            <div key={nome}>
                                <h3 className="m-0 mb-2 text-base"><NomeDoTime nome={nome} times={times} /></h3>
                                <ul className="m-0 list-none p-0">
                                    {campeonato.resultados
                                        .filter((r) => r.time === nome)
                                        .sort((a, b) => ordenar(a.ano, b.ano))
                                        .map((r, i) => (
                                            <li key={i} className="grid grid-cols-[7.5rem_1fr] items-baseline gap-x-4 border-b border-leu-gray-200 py-2.5 sm:grid-cols-[9rem_1fr]">
                                                <Ano ano={r.ano} />
                                                <span>
                                                    {r.serie && <span className="mr-3 text-[#4D483F]">{r.serie}</span>}
                                                    <Colocacao texto={r.colocacao} />
                                                    {r.obs && <span className="text-sm text-[#4D483F]"> · {r.obs}</span>}
                                                </span>
                                            </li>
                                        ))}
                                </ul>
                            </div>
                        ))}
                    </div>
                </Secao>
                <RodapeFonte />
            </CorpoEvento>
        </>
    )
}
