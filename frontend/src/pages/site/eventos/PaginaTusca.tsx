import { useState } from 'react'
import Secao from '../../../components/site/Secao'
import { VerTodos } from '../../../components/ui'
import { paginasEventos } from '../../../data/paginasEventos'
import { useAsync } from '../../../hooks/useAsync'
import { listarTimes } from '../../../services/leu'
import { AberturaEvento, CabecalhoEvento, Colocacao, CorpoEvento, OutrosEventos, RodapeFonte } from './componentes'
import { colocacaoPorExtenso, eventosJson, posicaoNumerica, resumoDeTitulos, type ResultadoTusca } from './dados'
import NomeDoTime from './ResultadoComLink'

/** Years shown before "Ver todos". */
const RECENTES = 3

const maiuscula = (texto: string) => texto.charAt(0).toUpperCase() + texto.slice(1)

/** Results of one year, best first; the events of the same modality with the same placing share a line ("Atletismo Feminino: 100 m, 1500 m"). */
function resultadosDoAno(resultados: ResultadoTusca[], ano: number) {
    const linhas = new Map<string, { modalidade: string; colocacao: string; provas: string[]; obs?: string }>()
    for (const r of resultados.filter((x) => x.ano === ano)) {
        const colocacao = colocacaoPorExtenso(r.colocacao)
        const [, modalidade, prova] = /^(.*?)(?: \((.+)\))?$/.exec(r.modalidade)!
        const chave = `${modalidade}|${colocacao}`
        const linha = linhas.get(chave) ?? { modalidade, colocacao, provas: [], obs: r.obs }
        if (prova) linha.provas.push(prova)
        linhas.set(chave, linha)
    }
    return [...linhas.values()].sort((a, b) => posicaoNumerica(a.colocacao) - posicaoNumerica(b.colocacao))
}

/** TUSCA: overall placings and results by year (newest first, by position within the year). */
export default function PaginaTusca() {
    const texto = paginasEventos.tusca
    const [todos, setTodos] = useState(false)
    const times = useAsync(listarTimes, []).dados ?? []
    const { geral, resultados, instagramOficial } = eventosJson.tusca
    const anos = [...new Set(resultados.map((r) => r.ano))].sort((a, b) => b - a)
    return (
        <>
            <CabecalhoEvento nome="TUSCA" logo="/eventos/tusca.webp" titulos={resumoDeTitulos(resultados)} />
            <CorpoEvento>
                <AberturaEvento texto={texto}>
                    <p className="m-0 mt-6">
                        <a href={`https://www.instagram.com/${instagramOficial}/`} target="_blank" rel="noopener noreferrer" className="toque font-semibold underline underline-offset-4 hover:text-[#C10000]">
                            @{instagramOficial}<span className="sr-only"> (abre em nova aba)</span>
                        </a>
                    </p>
                </AberturaEvento>
                <Secao titulo="Resultados da LEU" id="resultados">
                    <div id="anos-tusca" className="grid gap-12">
                        {(todos ? anos : anos.slice(0, RECENTES)).map((ano) => (
                            <div key={ano}>
                                <h3 className="num m-0 mb-1 text-[28px] leading-none font-extrabold">{ano}</h3>
                                <ul className="m-0 list-none p-0">
                                    {resultadosDoAno(resultados, ano).map((r) => (
                                        <li key={r.modalidade + r.colocacao} className="grid grid-cols-[minmax(0,1fr)_auto] items-baseline gap-x-6 border-b border-leu-gray-200 py-3">
                                            <span>
                                                <NomeDoTime nome={r.modalidade} times={times} />
                                                {(r.provas.length > 0 || r.obs) && <span className="block text-sm leading-normal text-leu-gray-700">{[maiuscula(r.provas.join(', ')), r.obs && maiuscula(r.obs)].filter(Boolean).join('. ')}</span>}
                                            </span>
                                            <Colocacao texto={r.colocacao} />
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        ))}
                    </div>
                    {!todos && anos.length > RECENTES && <VerTodos controla="anos-tusca" rotulo={`Ver todos os ${anos.length} anos`} onClick={() => setTodos(true)} className="mt-8 leu-md:max-w-[320px]" />}
                </Secao>
                <Secao titulo="Colocação geral da LEU" id="geral">
                    <ul className="m-0 grid list-none gap-1 p-0">
                        {[...geral].sort((a, b) => b.ano - a.ano).map((g) => (
                            <li key={g.ano}><span className="num mr-3 font-semibold">{g.ano}</span><Colocacao texto={g.colocacao} /></li>
                        ))}
                    </ul>
                </Secao>
                <OutrosEventos atual="tusca" />
                <RodapeFonte fontes={texto.fontes} />
            </CorpoEvento>
        </>
    )
}
