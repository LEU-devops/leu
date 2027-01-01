import { paginasEventos } from '../../../data/paginasEventos'
import { valeTrofeu } from '../../../lib/conquistas'
import { useAsync } from '../../../hooks/useAsync'
import { listarTimes } from '../../../services/leu'
import { AberturaEvento, CabecalhoEvento, ComoFunciona, CorpoEvento, OutrosEventos } from './componentes'
import { resumoDeTitulos, type Campeonato, type ResultadoCampeonato } from './dados'
import LinhaDoTempo from './LinhaDoTempo'
import SalaDeTrofeus from './SalaDeTrofeus'
import TimesCampeoes from './TimesCampeoes'

/** "Série C (2025.2)" + 2025 -> sorts by "2025.2"; without a semester, by the year. */
const momento = (r: ResultadoCampeonato) => /\d{4}\.\d/.exec(r.serie ?? '')?.[0] ?? String(r.ano ?? '')

/** "Série C 2025.2", "2018.2" or just the year. */
const nomeDaEdicao = (r: ResultadoCampeonato) => [r.serie?.replace(/\s*\(?\d{4}\.\d\)?/, '').trim(), momento(r) || 'Ano não informado'].filter(Boolean).join(' ')

/** One page for every championship the LEU plays, built from data/eventos.json. */
export default function PaginaCampeonato({ campeonato }: { campeonato: Campeonato }) {
    const texto = paginasEventos[campeonato.slug]
    const times = useAsync(listarTimes, []).dados ?? []
    const daModalidade = campeonato.resultados.filter(valeTrofeu)
    const trofeus = [...daModalidade].sort((a, b) => momento(b).localeCompare(momento(a))).map((r) => ({ time: r.time, edicao: nomeDaEdicao(r), colocacao: r.colocacao }))
    const resultados = (
        <>
            <SalaDeTrofeus trofeus={trofeus} times={times} />
            <LinhaDoTempo resultados={campeonato.resultados.map((r) => ({ ...r, escrito: r.time, edicao: r.serie && nomeDaEdicao(r) }))} geral={campeonato.geral} times={times} />
            <TimesCampeoes evento={`no ${campeonato.nome}`} resultados={daModalidade.map((r) => ({ nome: r.time, ano: r.ano, colocacao: r.colocacao }))} />
        </>
    )
    return (
        <>
            <CabecalhoEvento nome={campeonato.nome} organizacao={campeonato.organizacao} titulos={resumoDeTitulos(campeonato.resultados)} />
            <CorpoEvento>
                {texto ? <AberturaEvento texto={texto} resultados={resultados} /> : (
                    <>
                        {resultados}
                        {campeonato.comoFunciona && <ComoFunciona texto={campeonato.comoFunciona} />}
                    </>
                )}
                <OutrosEventos atual={campeonato.slug} />
            </CorpoEvento>
        </>
    )
}
