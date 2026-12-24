import Secao from '../../../components/site/Secao'
import { paginasEventos } from '../../../data/paginasEventos'
import { useAsync } from '../../../hooks/useAsync'
import { listarTimes } from '../../../services/leu'
import { AberturaEvento, CabecalhoEvento, Colocacao, ComoFunciona, CorpoEvento, OutrosEventos, RodapeFonte } from './componentes'
import { colocacaoPorExtenso, posicaoNumerica, resumoDeTitulos, titulosDe, type Campeonato, type ResultadoCampeonato } from './dados'
import NomeDoTime from './ResultadoComLink'

/** "Série C (2025.2)" + 2025 -> sorts by "2025.2"; without a semester, by the year. */
const momento = (r: ResultadoCampeonato) => /\d{4}\.\d/.exec(r.serie ?? '')?.[0] ?? String(r.ano ?? '')

/** One edition: "Série C 2025.2", "2018.2" or just the year. */
function Edicao({ r }: { r: ResultadoCampeonato }) {
    const serie = r.serie?.replace(/\s*\(?\d{4}\.\d\)?/, '').trim()
    const extra = /\((.+)\)/.exec(r.colocacao)?.[1] ?? r.obs
    return <span><span className="whitespace-nowrap">{serie && `${serie} `}<span className="num">{momento(r) || 'Ano não informado'}</span></span>{extra && <> <span className="inline-block text-leu-gray-700">({extra})</span></>}</span>
}

/** Results of one team: a line per placing, best first, with its editions together. */
function ResultadosDoTime({ resultados }: { resultados: ResultadoCampeonato[] }) {
    const grupos = new Map<string, ResultadoCampeonato[]>()
    for (const r of [...resultados].sort((a, b) => posicaoNumerica(a.colocacao) - posicaoNumerica(b.colocacao) || momento(b).localeCompare(momento(a)))) {
        const texto = colocacaoPorExtenso(r.colocacao.replace(/\s*\(.+\)/, ''))
        grupos.set(texto, [...(grupos.get(texto) ?? []), r])
    }
    return (
        <ul className="m-0 grid list-none gap-2 p-0">
            {[...grupos].map(([colocacao, itens]) => (
                <li key={colocacao} className="grid grid-cols-[7.5rem_minmax(0,1fr)] gap-x-4">
                    <Colocacao texto={colocacao} />
                    <span className="flex flex-wrap gap-x-5 gap-y-1">{itens.map((r, i) => <Edicao key={i} r={r} />)}</span>
                </li>
            ))}
        </ul>
    )
}

/** One page for every championship the LEU plays, built from data/eventos.json. */
export default function PaginaCampeonato({ campeonato }: { campeonato: Campeonato }) {
    const texto = paginasEventos[campeonato.slug]
    const times = useAsync(listarTimes, []).dados ?? []
    const porTime = [...new Set(campeonato.resultados.map((r) => r.time))]
        .map((nome) => ({ nome, resultados: campeonato.resultados.filter((r) => r.time === nome) }))
        .sort((a, b) => titulosDe(b.resultados) - titulosDe(a.resultados))
    return (
        <>
            <CabecalhoEvento nome={campeonato.nome} organizacao={campeonato.organizacao} titulos={resumoDeTitulos(campeonato.resultados)} />
            <CorpoEvento>
                {texto ? <AberturaEvento texto={texto} /> : campeonato.comoFunciona && <ComoFunciona texto={campeonato.comoFunciona} />}
                {campeonato.geral && campeonato.geral.length > 0 && (
                    <Secao titulo="Colocação geral da LEU" id="geral">
                        <ul className="m-0 grid list-none gap-1 p-0">
                            {[...campeonato.geral].sort((a, b) => b.ano - a.ano).map((g) => (
                                <li key={g.ano}><span className="num mr-3 font-semibold">{g.ano}</span><Colocacao texto={g.colocacao} /></li>
                            ))}
                        </ul>
                    </Secao>
                )}
                <Secao titulo="Resultados da LEU" id="resultados">
                    <ul className="m-0 list-none p-0">
                        {porTime.map(({ nome, resultados }) => (
                            <li key={nome} className="grid gap-x-8 gap-y-3 border-b border-leu-gray-200 py-5 first:pt-0 leu-md:grid-cols-[13rem_minmax(0,1fr)]">
                                <h3 className="m-0 text-lg leading-snug"><NomeDoTime nome={nome} times={times} /></h3>
                                <ResultadosDoTime resultados={resultados} />
                            </li>
                        ))}
                    </ul>
                </Secao>
                <OutrosEventos atual={campeonato.slug} />
                <RodapeFonte fontes={texto?.fontes} />
            </CorpoEvento>
        </>
    )
}
