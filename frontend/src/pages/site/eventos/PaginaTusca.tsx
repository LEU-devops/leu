import { IconWorld } from '@tabler/icons-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import TextoLongo from '../../../components/site/TextoLongo'
import Secao from '../../../components/site/Secao'
import { IconeInstagram, VerTodos } from '../../../components/ui'
import { paginasEventos } from '../../../data/paginasEventos'
import { useAsync } from '../../../hooks/useAsync'
import { ehTitulo } from '../../../lib/conquistas'
import { semProtocolo, urlInstagram } from '../../../lib/formato'
import { listarTimes } from '../../../services/leu'
import { AberturaEvento, CabecalhoEvento, Colocacao, ColocacaoGeral, CorpoEvento, OutrosEventos } from './componentes'
import { colocacaoPorExtenso, eventosJson, posicaoNumerica, resumoDeTitulos, type ResultadoTusca } from './dados'
import NomeDoTime from './ResultadoComLink'
import SalaDeTrofeus from './SalaDeTrofeus'
import TimesCampeoes from './TimesCampeoes'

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

/** Whose title it is, in the trophy room: beisebol and softbol are two disputes of one team, and the others are known by the name of the modality ("Atletismo Feminino (salto triplo)" is "Atletismo Feminino"). */
function donoDoTitulo(modalidade: string) {
    const [, nome, prova] = /^(.*?)(?: \((.+)\))?$/.exec(modalidade)!
    return nome.includes(' & ') && prova ? maiuscula(prova) : nome
}

/** TUSCA: the trophy room, the results by year (newest first, by position within the year) and the overall placings. */
export default function PaginaTusca() {
    const texto = paginasEventos.tusca
    const [todos, setTodos] = useState(false)
    const times = useAsync(listarTimes, []).dados ?? []
    const { geral, resultados, instagramOficial, siteOficial } = eventosJson.tusca
    const titulos = resultados.filter((r) => ehTitulo(r.colocacao)).sort((a, b) => b.ano - a.ano).map((r) => ({ time: donoDoTitulo(r.modalidade), edicao: String(r.ano) }))
    const anos = [...new Set(resultados.map((r) => r.ano))].sort((a, b) => b - a)
    return (
        <>
            <CabecalhoEvento nome="TUSCA" capa="tusca" redes={{ instagram: instagramOficial, site: siteOficial }} titulos={resumoDeTitulos(resultados)} />
            <CorpoEvento>
                <AberturaEvento
                    texto={texto}
                    resultados={
                        <>
                            <SalaDeTrofeus titulos={titulos} resultados={resultados.map((r) => ({ competicao: r.modalidade, colocacao: r.colocacao, ano: r.ano }))} times={times} />
                            <Secao titulo="Resultados da LEU" id="resultados">
                                <div id="anos-tusca" className="grid gap-12">
                                    {(todos ? anos : anos.slice(0, RECENTES)).map((ano) => (
                                        <div key={ano}>
                                            <h3 className="num m-0 mb-1 text-[28px] leading-none font-extrabold">{ano}</h3>
                                            <ul className="m-0 list-none p-0">
                                                {resultadosDoAno(resultados, ano).map((r) => (
                                                    <li key={r.modalidade + r.colocacao} className="grid grid-cols-[minmax(0,1fr)_auto] items-baseline gap-x-6 border-b border-leu-gray-200 py-3 last:border-b-0 last:pb-0">
                                                        <div>
                                                            <NomeDoTime nome={r.modalidade} times={times} />
                                                            {(r.provas.length > 0 || r.obs) && <TextoLongo className="text-sm leading-normal text-leu-gray-700">{[maiuscula(r.provas.join(', ')), r.obs && maiuscula(r.obs)].filter(Boolean).join('. ')}</TextoLongo>}
                                                        </div>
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
                                <ColocacaoGeral geral={geral} />
                            </Secao>
                            <TimesCampeoes evento="na TUSCA" resultados={resultados.map((r) => ({ nome: r.modalidade.replace(/ \(.+\)$/, ''), ano: r.ano, colocacao: r.colocacao }))} />
                        </>
                    }
                >
                    <TextoLongo className="mt-8 max-w-[65ch] text-[17px] sm:text-lg">
                        Quer ir com a gente, para jogar ou para torcer? <Link to="/contato?assunto=tusca" className="font-bold text-leu-red underline decoration-2 underline-offset-4 hover:decoration-4">Pergunte sobre o pacote</Link>
                    </TextoLongo>
                    <ul aria-label="TUSCA na internet" className="m-0 mt-4 flex list-none flex-wrap gap-x-8 p-0">
                        {[
                            { href: urlInstagram(instagramOficial), texto: `@${instagramOficial}`, icone: <IconeInstagram tamanho={24} /> },
                            { href: siteOficial, texto: semProtocolo(siteOficial), icone: <IconWorld size={24} stroke={1.5} aria-hidden="true" /> },
                        ].map((l) => (
                            <li key={l.href}>
                                <a href={l.href} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-(--tap-min) items-center gap-2 font-semibold hover:text-leu-red">
                                    {l.icone}<span className="underline underline-offset-4">{l.texto}</span><span className="sr-only"> (abre em nova aba)</span>
                                </a>
                            </li>
                        ))}
                    </ul>
                </AberturaEvento>
                <OutrosEventos atual="tusca" />
            </CorpoEvento>
        </>
    )
}
