import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import EscudoAtletica from '../../../../components/site/EscudoAtletica'
import { useAsync } from '../../../../hooks/useAsync'
import { cx } from '../../../../lib/cx'
import { listarAtleticas } from '../../../../services/leu'
import { escudoReage } from '../componentes'
import { escudoDe } from '../dados'
import { anosCopaEng, anosSemCopaEng, campeasCopaEng, edicoesCopaEng, fraseDoRanking, ultimaEdicao, type CampeaCopaEng, type EdicaoCopaEng } from './historico'
import Secao from './Secao'

const listaDeAnos = (anos: number[]) => new Intl.ListFormat('pt-BR').format(anos.map(String))

/** One column per year, the same in the header and in every line. */
const colunas = { gridTemplateColumns: `repeat(${anosCopaEng.length}, minmax(0, 1fr))` }
const grade = 'grid gap-x-0.5 leu-md:gap-x-[3px]'
/** Number of titles, shield with name and years. Below leu-md the number goes to the end of the first line and the years come under it. */
const linha = 'grid grid-cols-[minmax(0,1fr)_auto] leu-md:grid-cols-[3.5rem_15.5rem_minmax(0,1fr)]'

const casaPreta = 'bg-leu-black text-leu-paper'
const casaVermelha = 'bg-leu-red text-leu-paper'
const casaOnline = 'border-2 border-leu-black bg-leu-paper text-leu-black'

function corDaCasa(vitoria: EdicaoCopaEng | undefined) {
    if (!vitoria) return 'bg-leu-gray-100/60'
    if (vitoria.online) return casaOnline
    return vitoria === ultimaEdicao ? casaVermelha : casaPreta
}

/** Years over the columns, every four counted back from the last one, every eight on small screens. The ends line up with the ends of the grid. */
function Anos() {
    const ultimo = anosCopaEng.length - 1
    return (
        <div className={cx(linha, 'border-b border-leu-gray-200 pb-2 text-leu-gray-700')} aria-hidden="true">
            <div className={cx(grade, 'col-span-full leu-md:col-start-3')} style={colunas}>
                {anosCopaEng.map((ano, i) => (ultimo - i) % 4 === 0 && (
                    <span key={ano} className={cx('num flex row-start-1', i === 0 ? 'justify-start' : i === ultimo ? 'justify-end' : 'justify-center', (ultimo - i) % 8 !== 0 && 'max-leu-md:hidden')} style={{ gridColumnStart: i + 1 }}>
                        <span className="shrink-0 whitespace-nowrap">{ano}</span>
                    </span>
                ))}
            </div>
        </div>
    )
}

/** Line of one champion, all of it a link to the atlética. The squares are only for the eyes: screen readers get the name, the total and the years. */
function Campea({ campea, escudo }: { campea: CampeaCopaEng; escudo: Parameters<typeof EscudoAtletica>[0]['atletica'] }) {
    const { id, sigla, vitorias } = campea
    const presenciais = vitorias.filter((v) => !v.online).map((v) => v.ano)
    const online = vitorias.filter((v) => v.online).map((v) => v.ano)
    const anos = [presenciais.length > 0 && listaDeAnos(presenciais), online.length > 0 && `${listaDeAnos(online)}, online`].filter(Boolean).join('; ')
    return (
        <li className="border-b border-leu-gray-200">
            <Link to={`/atleticas/${id}`} className={cx(linha, 'group items-center gap-y-3 py-5 text-leu-black leu-md:py-4')}>
                <span className="sr-only">{sigla}, {vitorias.length} {vitorias.length === 1 ? 'título' : 'títulos'}: {anos}</span>
                <span className="num col-start-2 row-start-1 text-[36px] leading-none font-extrabold leu-md:col-start-1 leu-md:text-[56px]" aria-hidden="true">{vitorias.length}</span>
                <span className="col-start-1 row-start-1 flex min-w-0 items-center gap-3 leu-md:col-start-2 leu-md:gap-4" aria-hidden="true">
                    <EscudoAtletica atletica={escudo} semMoldura decorativo className={cx('[--tamanho:40px] leu-md:[--tamanho:60px]', escudoReage)} />
                    <span className="condensada text-[24px] leading-none leu-md:text-[32px]">{sigla}</span>
                </span>
                <span className={cx(grade, 'col-span-full leu-md:col-span-1 leu-md:col-start-3 leu-md:row-start-1')} style={colunas} aria-hidden="true">
                    {anosCopaEng.map((ano) => {
                        const vitoria = vitorias.find((v) => v.ano === ano)
                        if (anosSemCopaEng.includes(ano)) return <span key={ano} />
                        return (
                            <span key={ano} className={cx('num flex h-7 items-center justify-center leading-none font-bold leu-md:h-11', corDaCasa(vitoria))}>
                                {vitoria && <span className="max-leu-md:hidden">{String(ano).slice(2)}</span>}
                            </span>
                        )
                    })}
                </span>
                <span className="num col-span-full flex flex-wrap gap-x-2.5 leading-snug font-semibold leu-md:hidden" aria-hidden="true">
                    {vitorias.map((v) => <span key={v.ano}>{v.ano}</span>)}
                </span>
            </Link>
        </li>
    )
}

function ItemDaLegenda({ cor, children }: { cor: string; children: ReactNode }) {
    return <li className="flex items-center gap-2.5"><span className={cx('size-[18px] shrink-0', cor)} aria-hidden="true" />{children}</li>
}

/**
 * Ranking and champions of every year in one block: a line per atlética that has won, with one square for each year from
 * the first edition to the last. Everything comes from data/historicoCampeoes.ts, the opening sentence included.
 */
export default function Ranking() {
    const atleticas = useAsync(listarAtleticas, [])
    return (
        <Secao id="ranking" titulo="Ranking das atléticas" principal>
            <p className="m-0 max-w-[58ch] text-lg leading-[1.5] text-pretty">{fraseDoRanking}</p>
            <div className="mt-8 leu-md:mt-10">
                <Anos />
                <ol className="m-0 list-none p-0">
                    {campeasCopaEng.map((c) => <Campea key={c.codigo} campea={c} escudo={escudoDe(c.id, atleticas.dados)} />)}
                </ol>
            </div>
            <ul className="m-0 mt-5 flex list-none flex-col gap-x-8 gap-y-2.5 p-0 text-leu-gray-700 leu-md:flex-row leu-md:flex-wrap" aria-label="Legenda">
                <ItemDaLegenda cor={casaVermelha}>Atual campeã</ItemDaLegenda>
                <ItemDaLegenda cor={casaPreta}>Campeã</ItemDaLegenda>
                {edicoesCopaEng.some((e) => e.online) && <ItemDaLegenda cor={casaOnline}><span>Edição online, a Copa <span className="whitespace-nowrap">E-ngenharia</span></span></ItemDaLegenda>}
                {anosSemCopaEng.length > 0 && <li>Não houve edição em {listaDeAnos(anosSemCopaEng)}</li>}
            </ul>
            <p className="m-0 mt-5 text-leu-gray-700">A AAAFEEC também venceu a Cyber Cup, em 2021.</p>
        </Secao>
    )
}
