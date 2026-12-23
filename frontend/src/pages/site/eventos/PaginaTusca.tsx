import { useState } from 'react'
import Secao from '../../../components/site/Secao'
import { VerTodos } from '../../../components/ui'
import { useAsync } from '../../../hooks/useAsync'
import { cx } from '../../../lib/cx'
import { listarTimes } from '../../../services/leu'
import { CabecalhoEvento, Colocacao, ComoFunciona, CorpoEvento, RodapeFonte } from './componentes'
import { eventosJson, posicaoNumerica } from './dados'
import NomeDoTime from './ResultadoComLink'

/** Years shown before "Ver todos" on phones. */
const RECENTES = 3

/** TUSCA: overall placings and results by year (newest first, by position within the year). */
export default function PaginaTusca() {
    const [todos, setTodos] = useState(false)
    const times = useAsync(listarTimes, []).dados ?? []
    const { geral, resultados, instagramOficial } = eventosJson.tusca
    const anos = [...new Set(resultados.map((r) => r.ano))].sort((a, b) => b - a)
    return (
        <>
            <CabecalhoEvento nome="TUSCA" logo="/eventos/tusca.webp" />
            <CorpoEvento>
                <ComoFunciona texto={eventosJson.tusca.comoFunciona}>
                    <p className="m-0 mt-4">
                        <a href={`https://www.instagram.com/${instagramOficial}/`} target="_blank" rel="noopener noreferrer" className="toque font-semibold underline underline-offset-4 hover:text-[#C10000]">
                            @{instagramOficial}<span className="sr-only"> (abre em nova aba)</span>
                        </a>
                    </p>
                </ComoFunciona>
                <Secao titulo="Colocação geral da LEU" id="geral">
                    <ul className="m-0 grid list-none gap-1 p-0">
                        {[...geral].sort((a, b) => b.ano - a.ano).map((g) => (
                            <li key={g.ano} title={g.fonte}><span className="num mr-3 font-semibold">{g.ano}</span><Colocacao texto={g.colocacao} /></li>
                        ))}
                    </ul>
                </Secao>
                <Secao titulo="Resultados por ano" id="resultados">
                    <div id="anos-tusca" className="grid gap-8">
                        {anos.map((ano, i) => (
                            <div key={ano} className={cx(!todos && i >= RECENTES && 'max-md:hidden')}>
                                <h3 className="num m-0 mb-2 text-base font-semibold text-[#4D483F]">{ano}</h3>
                                <ul className="m-0 list-none p-0">
                                    {resultados
                                        .filter((r) => r.ano === ano)
                                        .sort((a, b) => posicaoNumerica(a.colocacao) - posicaoNumerica(b.colocacao))
                                        .map((r) => (
                                            <li key={r.modalidade} className="flex flex-wrap items-baseline justify-between gap-x-4 border-b border-leu-gray-200 py-2.5 has-[a]:pointer-coarse:py-0" title={r.fonte}>
                                                <span><NomeDoTime nome={r.modalidade} times={times} />{r.obs && <span className="text-sm text-[#4D483F]"> · {r.obs}</span>}</span>
                                                <Colocacao texto={r.colocacao} />
                                            </li>
                                        ))}
                                </ul>
                            </div>
                        ))}
                    </div>
                    {!todos && anos.length > RECENTES && <VerTodos controla="anos-tusca" rotulo={`Ver todos os ${anos.length} anos`} onClick={() => setTodos(true)} className="mt-8 md:hidden" />}
                </Secao>
                <RodapeFonte />
            </CorpoEvento>
        </>
    )
}
