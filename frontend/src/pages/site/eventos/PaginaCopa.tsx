import { useState } from 'react'
import Secao from '../../../components/site/Secao'
import { Link } from 'react-router-dom'
import { anosSemEdicao, edicoesDoEvento, nomeEvento, rankingDeTitulos, torcidaDoEvento, type Edicao } from '../../../data/historicoCampeoes'
import { VerTodos } from '../../../components/ui'
import { cx } from '../../../lib/cx'
import { CabecalhoEvento, ComoFunciona, CorpoEvento, Podio, RodapeFonte } from './componentes'
import { eventosJson, nomeDaAtletica } from './dados'

type Copa = 'copa-bixe' | 'copa-eng'

const nf = (n: number | string) => (typeof n === 'number' ? n.toLocaleString('pt-BR') : n)

function Atletica({ codigo }: { codigo: string }) {
    const nome = nomeDaAtletica(codigo)
    return (
        <Link to={`/atleticas/${nome}`} className="toque font-semibold hover:text-[#C10000] hover:underline">{nome}</Link>
    )
}

type Linha = { ano: number; edicao?: Edicao; semEdicao?: string }

function linhasDaCopa(copa: Copa): Linha[] {
    return [
        ...edicoesDoEvento(copa).map((edicao) => ({ ano: edicao.ano, edicao })),
        ...anosSemEdicao[copa].map((a) => ({ ano: a.ano, semEdicao: a.motivo })),
    ].sort((a, b) => b.ano - a.ano)
}

/** Editions shown before "Ver todas" below 960px. */
const RECENTES = 6

function TabelaEdicoes({ linhas }: { linhas: Linha[] }) {
    const [todas, setTodas] = useState(linhas.length <= RECENTES)
    return (
        <>
            <table className="hidden w-full border-collapse leu-md:table">
                <thead>
                    <tr className="border-b border-leu-gray-200 text-left text-sm text-[#4D483F]">
                        <th scope="col" className="py-2 pr-4 font-semibold">Ano</th>
                        <th scope="col" className="py-2 pr-4 font-semibold">1º</th>
                        <th scope="col" className="py-2 pr-4 font-semibold">2º</th>
                        <th scope="col" className="py-2 font-semibold">3º</th>
                    </tr>
                </thead>
                <tbody>
                    {linhas.map((l) => (
                        <tr key={l.ano} className="border-b border-leu-gray-200 align-baseline" title={l.edicao?.fonte}>
                            <th scope="row" className="num py-3 pr-4 text-left font-normal">{l.ano}</th>
                            {l.edicao ? (
                                [0, 1, 2].map((i) => (
                                    <td key={i} className="py-3 pr-4">
                                        {l.edicao!.podio[i] && <Atletica codigo={l.edicao!.podio[i]} />}
                                    </td>
                                ))
                            ) : (
                                <td colSpan={3} className="py-3 text-sm text-[#4D483F]">{l.semEdicao}</td>
                            )}
                        </tr>
                    ))}
                </tbody>
            </table>
            <ul id="edicoes-lista" className="m-0 list-none p-0 leu-md:hidden">
                {(todas ? linhas : linhas.slice(0, RECENTES)).map((l) => (
                    <li key={l.ano} className={cx('border-b border-leu-gray-200 py-3', l.edicao?.podio.length === 1 && 'flex items-center gap-5 py-1.5 [&>p]:mb-0')} title={l.edicao?.fonte}>
                        <p className="num m-0 mb-1 font-semibold">{l.ano}</p>
                        {l.edicao ? (
                            <Podio codigos={l.edicao.podio} />
                        ) : (
                            <p className="m-0 text-sm text-[#4D483F]">{l.semEdicao}</p>
                        )}
                    </li>
                ))}
            </ul>
            {!todas && <VerTodos controla="edicoes-lista" rotulo={`Ver todos os ${linhas.length} anos`} onClick={() => setTodas(true)} className="mt-6 leu-md:hidden" />}
        </>
    )
}

function ImpactoSocial({ copa }: { copa: Copa }) {
    const s = eventosJson.social2026[copa === 'copa-eng' ? 'copa-eng-2026' : 'copa-bixe-2026'] as Record<string, number>
    const itens =
        copa === 'copa-eng'
            ? [`${nf(s.alimentos_kg)} kg de alimentos`, `${nf(s.tampinhas_L)} L de tampinhas`, `${nf(s.criancas_apadrinhadas)} crianças apadrinhadas`, `${nf(s.participacoes_sociais)} participações sociais`]
            : [`${nf(s.alimentos_kg)} kg de alimentos`, `${nf(s.roupas_kg)} kg de roupas`, `${nf(s.kits_higiene_itens)} itens de kits de higiene`]
    return (
        <Secao titulo="Impacto social 2026" id="impacto-social">
            <p className="m-0 text-[#4D483F]" title={String(eventosJson.social2026[copa === 'copa-eng' ? 'copa-eng-2026' : 'copa-bixe-2026'].fonte)}>{itens.join(' · ')}</p>
        </Secao>
    )
}

/** Copa Bixe and Copa Engenharia: podium by edition, ranking of titles, Troféu Torcida and 2026 social impact. */
export default function PaginaCopa({ copa }: { copa: Copa }) {
    const nome = copa === 'copa-bixe' ? 'Copa Bixe' : 'Copa Engenharia'
    const ranking = rankingDeTitulos(copa)
    const torcida = torcidaDoEvento(copa)
    const online = edicoesDoEvento('copa-e-ng')
    const cyber = edicoesDoEvento('cyber-cup')
    return (
        <>
            <CabecalhoEvento nome={nome} campea={copa} />
            <CorpoEvento>
                <ComoFunciona texto={eventosJson.copas[copa].comoFunciona} />
                <Secao titulo="Campeãs por edição" id="edicoes">
                    <TabelaEdicoes linhas={linhasDaCopa(copa)} />
                </Secao>
                <Secao titulo="Maiores campeãs" id="maiores-campeas">
                    <ol className="m-0 grid list-none gap-1 p-0">
                        {ranking.map((r) => (
                            <li key={r.codigo} className="flex items-baseline justify-between gap-4 border-b border-leu-gray-200 py-2 pointer-coarse:py-0">
                                <Atletica codigo={r.codigo} />
                                <span className="num">{r.titulos === 1 ? '1 título' : `${r.titulos} títulos`}</span>
                            </li>
                        ))}
                    </ol>
                </Secao>
                <Secao titulo="Troféu Torcida" id="torcida">
                    <ul className="m-0 grid list-none gap-1 p-0">
                        {torcida.map((t) => (
                            <li key={t.ano}><span className="num mr-3">{t.ano}</span><Atletica codigo={t.atletica} /></li>
                        ))}
                    </ul>
                </Secao>
                <ImpactoSocial copa={copa} />
                {copa === 'copa-eng' && (
                    <Secao titulo="Edições online (Copa E-ngenharia)" id="online">
                        <ul className="m-0 grid list-none gap-2 p-0">
                            {online.map((e) => (
                                <li key={e.ano} title={e.fonte}>
                                    <span className="num mr-3 font-semibold">{e.ano}</span>
                                    {e.podio.map((codigo, i) => <span key={codigo} className="mr-3 whitespace-nowrap"><span className="num text-[#4D483F]">{i + 1}º </span><Atletica codigo={codigo} /></span>)}
                                </li>
                            ))}
                        </ul>
                        {cyber.map((e) => (
                            <p key={e.ano} className="m-0 mt-4" title={e.fonte}><span className="num mr-3 font-semibold">{e.ano}</span>{nomeEvento['cyber-cup']}: campeã <Atletica codigo={e.podio[0]} /></p>
                        ))}
                    </Secao>
                )}
                <RodapeFonte />
            </CorpoEvento>
        </>
    )
}
