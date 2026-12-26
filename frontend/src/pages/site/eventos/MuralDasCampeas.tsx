import { useState } from 'react'
import { Link } from 'react-router-dom'
import { anosSemEdicao, edicoesDoEvento, idDaAtletica, quadroDeTitulos } from '../../../data/historicoCampeoes'
import { VerTodos } from '../../../components/ui'
import { useMediaQuery } from '../../../hooks/useMediaQuery'
import { cx } from '../../../lib/cx'
import type { EventoComCampea } from './dados'
import Escudo from './Escudo'
import { organizados } from './listas'

const eventos = organizados()
const campeas = Object.fromEntries(eventos.map((e) => [e.slug, new Map(edicoesDoEvento(e.slug).map((ed) => [ed.ano, idDaAtletica(ed.podio[0])]))])) as Record<EventoComCampea, Map<number, string>>
const todosAnos = Object.values(campeas).flatMap((m) => [...m.keys()])
const anos = Array.from({ length: Math.max(...todosAnos) - Math.min(...todosAnos) + 1 }, (_, i) => Math.min(...todosAnos) + i)
/** Years on phones before "Ver todos". */
const RECENTES = 8
const quadro = quadroDeTitulos().filter((l) => l.total > 0)

/** "AAAFEAGRI" -> "FEAGRI": in the wide table there is room only for the part that tells one from the other. */
const curta = (id: string) => id.replace(/^AAA/, '')

function semEdicao(slug: EventoComCampea, ano: number) {
    return slug !== 'jubileu' && anosSemEdicao[slug].some((a) => a.ano === ano)
}

/** One cell of the mural: the shield of the champion, a dash when there was no edition, empty when there is no record. */
function Celula({ slug, ano, escolhida, curto }: { slug: EventoComCampea; ano: number; escolhida: string | null; curto?: boolean }) {
    const campea = campeas[slug].get(ano)
    return (
        <td className="p-0 text-center align-middle">
            {campea ? (
                <span className={cx('inline-flex flex-col items-center gap-1.5 align-middle transition-[opacity,scale] duration-300 ease-leu', escolhida && (campea === escolhida ? 'scale-110' : 'opacity-15'))}>
                    <Escudo id={campea} className="[--tamanho:52px] leu-lg:[--tamanho:38px]" />
                    <span aria-hidden="true" className="text-[13px] leading-none font-semibold font-stretch-condensed">{curto ? curta(campea) : campea}</span>
                    <span className="sr-only">{campea}</span>
                </span>
            ) : semEdicao(slug, ano) ? (
                <span className="text-leu-gray-700"><span aria-hidden="true">–</span><span className="sr-only">Sem edição presencial</span></span>
            ) : null}
        </td>
    )
}

function NomeDoEvento({ evento }: { evento: (typeof eventos)[number] }) {
    return (
        <Link to={`/campeonatos/${evento.slug}`} className="condensada inline-flex min-h-11 min-w-11 items-center text-[clamp(22px,6.4vw,36px)] leading-[0.95] text-leu-black underline-offset-4 hover:underline leu-lg:text-[34px] leu-lg:whitespace-nowrap">
            {evento.nome}
        </Link>
    )
}

/** Every champion since the first record; one atlética can be highlighted. */
export default function MuralDasCampeas() {
    const [escolhida, setEscolhida] = useState<string | null>(null)
    const [todos, setTodos] = useState(false)
    const largo = useMediaQuery('(min-width: 75rem)')
    const linha = quadro.find((l) => l.id === escolhida)
    const contagem = linha && [[linha.copaEng, 'COPA ENG'], [linha.copaBixe, 'COPA BIXE'], [linha.jubileu, 'JUBILEU']].filter(([n]) => n).map(([n, nome]) => `${n} na ${nome}`.replace('na JUBILEU', 'no JUBILEU'))
    return (
        <section className="py-(--section-y)" aria-labelledby="campeas">
            <div className="container-site">
                <h2 id="campeas">Campeãs ano a ano</h2>
                <div role="group" aria-label="Destacar uma atlética" className="mt-6 flex flex-wrap gap-2">
                    {quadro.map((l) => (
                        <button
                            key={l.id}
                            type="button"
                            aria-pressed={escolhida === l.id}
                            onClick={() => setEscolhida(escolhida === l.id ? null : l.id)}
                            className={cx('inline-flex min-h-12 cursor-pointer items-center gap-2.5 rounded-full border-0 py-1.5 pr-5 pl-2.5 font-semibold transition-colors duration-150', escolhida === l.id ? 'bg-leu-black text-leu-paper' : 'bg-leu-gray-100 text-leu-black hover:bg-leu-gray-200')}
                        >
                            <Escudo id={l.id} sobreEscuro={escolhida === l.id} className="[--tamanho:34px]" />
                            {l.id}
                        </button>
                    ))}
                </div>
                <p role="status" className="m-0 mt-5 min-h-[2lh] text-lg sm:min-h-[1.5lh]">
                    {linha
                        ? <><strong>{linha.id}: {linha.total} {linha.total === 1 ? 'título' : 'títulos'}.</strong> {new Intl.ListFormat('pt-BR').format(contagem!)}.</>
                        : <span className="text-leu-gray-700">Escolha uma atlética para ver onde ela foi campeã.</span>}
                </p>

                {largo ? (
                    <table className="mt-2 w-full table-fixed border-collapse">
                        <caption className="sr-only">Atlética campeã de cada campeonato, por ano</caption>
                        <thead>
                            <tr>
                                <td className="w-[170px]" />
                                {anos.map((a) => <th key={a} scope="col" className="num py-2 text-base font-bold text-leu-gray-700"><span aria-hidden="true">{String(a).slice(2)}</span><span className="sr-only">{a}</span></th>)}
                            </tr>
                        </thead>
                        <tbody>
                            {eventos.map((e) => (
                                <tr key={e.slug} className="h-[96px] border-t border-leu-gray-200">
                                    <th scope="row" className="text-left"><NomeDoEvento evento={e} /></th>
                                    {anos.map((a) => <Celula key={a} slug={e.slug} ano={a} escolhida={escolhida} curto />)}
                                </tr>
                            ))}
                        </tbody>
                    </table>
                ) : (
                    <>
                    <table id="mural-anos" className="mt-2 w-full table-fixed border-collapse">
                        <caption className="sr-only">Atlética campeã de cada campeonato, por ano</caption>
                        <thead>
                            <tr>
                                <td className="w-[58px]" />
                                {eventos.map((e) => <th key={e.slug} scope="col" className="px-1 pb-3 align-bottom"><NomeDoEvento evento={e} /></th>)}
                            </tr>
                        </thead>
                        <tbody>
                            {[...anos].reverse().slice(0, todos ? undefined : RECENTES).map((a) => (
                                <tr key={a} className="h-[88px] border-t border-leu-gray-200">
                                    <th scope="row" className="num text-left text-xl font-bold">{a}</th>
                                    {eventos.map((e) => <Celula key={e.slug} slug={e.slug} ano={a} escolhida={escolhida} />)}
                                </tr>
                            ))}
                        </tbody>
                    </table>
                    {!todos && <VerTodos controla="mural-anos" rotulo={`Ver desde ${anos[0]}`} onClick={() => setTodos(true)} className="mt-5" />}
                    </>
                )}
                <p className="m-0 mt-5 max-w-none text-sm text-leu-gray-700">O traço marca os anos sem edição presencial. Espaço vazio: não há registro no arquivo da LEU.</p>
            </div>
        </section>
    )
}
