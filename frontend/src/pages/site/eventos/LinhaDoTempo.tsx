import { useLayoutEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from 'react'
import Secao from '../../../components/site/Secao'
import { ehTitulo, valeTrofeu } from '../../../lib/conquistas'
import { cx } from '../../../lib/cx'
import type { Time } from '../../../types/site'
import { ContagemConquistas } from '../times/ConquistasTime'
import { Colocacao } from './componentes'
import { colocacaoPorExtenso, porModalidade, posicaoNumerica, premioDe, type ColocacaoGeral } from './dados'
import NomeDoTime from './ResultadoComLink'

/** A result of the LEU in a championship. `escrito`: whose it is, as in the data. `edicao`: which one within the year, "Série C 2025.2". */
export interface ResultadoNoTempo { escrito: string; ano: number | null; edicao?: string; colocacao: string; obs?: string; prova?: true }

interface Linha { escrito: string; nome: string; colocacao: string; detalhes: string[] }

/** Some results of old data have no year. */
type Ano = number | null

const maiuscula = (texto: string) => texto.charAt(0).toUpperCase() + texto.slice(1)

/** Results of one year, best first, with the prizes of each modality together. The events and the editions with the same placing share a line ("Atletismo Feminino: 100 m, 1500 m"). */
function linhasDoAno(resultados: ResultadoNoTempo[]) {
    const linhas = new Map<string, Linha & { obs: Set<string> }>()
    for (const r of [...resultados].sort((a, b) => posicaoNumerica(a.colocacao) - posicaoNumerica(b.colocacao))) {
        const [, posicao, daColocacao] = /^(.*?)(?:\s*\((.+)\))?$/.exec(r.colocacao)!
        const { nome, prova } = premioDe(r.escrito)
        const colocacao = colocacaoPorExtenso(posicao)
        const chave = `${nome}|${colocacao}`
        const linha = linhas.get(chave) ?? { escrito: r.escrito, nome, colocacao, detalhes: [], obs: new Set() }
        linha.detalhes.push(...[prova, r.edicao?.replace(/ /g, '\u00a0')].filter((x) => x !== undefined))
        for (const o of [daColocacao, r.obs]) if (o) linha.obs.add(maiuscula(o))
        linhas.set(chave, linha)
    }
    const escritas = [...linhas.values()].map(({ obs, ...l }) => ({ ...l, detalhes: [maiuscula(l.detalhes.join(', ')), ...obs].filter(Boolean) }))
    return porModalidade(escritas, (l) => l.escrito).map(({ modalidade, itens }) => {
        const nomes = itens.map((l) => l.nome)
        return { modalidade, itens: [...itens].sort((a, b) => nomes.indexOf(a.nome) - nomes.indexOf(b.nome)) }
    })
}

/** A prize, with its placing at the right. The name of the team shows once for its different placings. */
function Resultado({ linha: { escrito, nome, colocacao, detalhes }, repete, times }: { linha: Linha; repete: boolean; times: Time[] }) {
    return (
        <div className="grid grid-cols-[minmax(0,1fr)_auto] items-baseline gap-x-6">
            <div>
                {repete ? <span className="sr-only">{nome}</span> : <NomeDoTime nome={nome} modalidade={escrito} times={times} />}
                {detalhes.length > 0 && <p className="m-0 text-sm leading-normal text-leu-gray-700 pointer-coarse:pb-2">{detalhes.join('. ').replace(/ m\b/g, '\u00a0m')}</p>}
            </div>
            <Colocacao texto={colocacao} />
        </div>
    )
}

/** What is written at each year: its overall placing, when the championship has one, the point on the line and the year. */
function PontoDoAno({ ano, colocacao, comPosicao }: { ano: Ano; colocacao?: string; comPosicao: boolean }) {
    return (
        <>
            {comPosicao && <span className="num self-end pb-2.5 text-[30px] font-extrabold">{colocacao ? `${posicaoNumerica(colocacao)}º` : '–'}</span>}
            <span className={cx('size-2.5 self-center rounded-full bg-current', !comPosicao && 'mt-3')} />
            <span className={cx('self-center', ano ? 'num text-[18px] font-bold' : 'text-sm font-semibold')}>{ano ?? 'Sem ano'}</span>
        </>
    )
}

/**
 * The line, from the oldest to the newest year, with the overall placing of the LEU over each one, where the championship has it.
 * The chosen year is in a red block that slides along the line: a second copy of it, white on red, seen only through a window of the
 * size of one year, so that whatever the block passes over turns white at its edge. On phones the line scrolls sideways.
 */
function Regua({ anos, atual, escolher, geral }: { anos: Ano[]; atual: number; escolher: (i: number) => void; geral: Map<Ano, ColocacaoGeral> }) {
    const faixa = useRef<HTMLDivElement>(null)
    const primeira = useRef(true)
    const comPosicao = [...geral.values()].some((g) => g.colocacao)
    const fileira = 'grid grid-cols-[repeat(var(--anos),minmax(0,1fr))] justify-items-center'
    const marco = cx('grid justify-items-center', comPosicao ? 'h-[104px] grid-rows-[57px_12px_35px]' : 'h-[60px] grid-rows-[24px_36px]')
    // The block has the width of a year, and at most the 72px of the button.
    const centro = ((atual + 0.5) / anos.length) * 100
    const metade = `min(36px, ${50 / anos.length}%)`

    // The chosen year goes to the middle of the strip. Only sideways: the page stays where it is.
    useLayoutEffect(() => {
        const aba = faixa.current?.querySelector<HTMLElement>('[aria-selected=true]')
        if (!aba) return
        const calma = primeira.current || matchMedia('(prefers-reduced-motion: reduce)').matches
        faixa.current!.scrollTo({ left: aba.offsetLeft - (faixa.current!.clientWidth - aba.offsetWidth) / 2, behavior: calma ? 'instant' : 'smooth' })
        primeira.current = false
    }, [atual])

    function aoTeclar(e: KeyboardEvent) {
        const destino = { ArrowLeft: atual - 1, ArrowRight: atual + 1, Home: 0, End: anos.length - 1 }[e.key]
        if (destino === undefined) return
        e.preventDefault()
        const i = Math.min(Math.max(destino, 0), anos.length - 1)
        escolher(i)
        faixa.current?.querySelectorAll<HTMLElement>('[role=tab]')[i].focus({ preventScroll: true })
    }

    return (
        <div ref={faixa} className="-mx-(--gutter) overflow-x-auto px-(--gutter) py-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            <div style={{ '--anos': anos.length } as CSSProperties} className="relative w-[max(100%,var(--anos)*58px)] leading-none leu-md:w-full">
                <span aria-hidden="true" className={cx('absolute inset-x-px h-0.5 bg-leu-black', comPosicao ? 'top-[62px]' : 'top-[17px]')} />
                <div role="tablist" aria-label="Ano dos resultados" onKeyDown={aoTeclar} className={cx(fileira, 'relative')}>
                    {anos.map((ano, i) => {
                        const colocacao = geral.get(ano)?.colocacao
                        return (
                            <button
                                key={ano ?? 'sem-ano'}
                                type="button"
                                role="tab"
                                id={`ano-${ano ?? 'sem-ano'}`}
                                aria-label={[ano ?? 'Sem ano', colocacao].filter(Boolean).join(', ')}
                                aria-selected={i === atual}
                                aria-controls="resultados-do-ano"
                                tabIndex={i === atual ? 0 : -1}
                                onClick={() => escolher(i)}
                                className={cx(marco, 'w-full max-w-[72px] cursor-pointer border-0 bg-transparent p-0 text-leu-black hover:text-leu-red')}
                            >
                                <PontoDoAno ano={ano} colocacao={colocacao} comPosicao={comPosicao} />
                            </button>
                        )
                    })}
                </div>
                <div aria-hidden="true" className={cx(fileira, 'pointer-events-none absolute inset-0 bg-leu-red text-leu-paper transition-[clip-path] duration-500 ease-leu motion-reduce:transition-none')} style={{ clipPath: `inset(0 calc(100% - ${centro}% - ${metade}) 0 calc(${centro}% - ${metade}) round 6px)` }}>
                    {anos.map((ano) => <div key={ano ?? 'sem-ano'} className={marco}><PontoDoAno ano={ano} colocacao={geral.get(ano)?.colocacao} comPosicao={comPosicao} /></div>)}
                </div>
            </div>
        </div>
    )
}

/**
 * "Resultados da LEU" of a championship as a horizontal timeline: choosing a year shows its overall placing and the results of that
 * year only, under the line. It opens on the latest one. By mouse, touch or keyboard (arrows, Home and End).
 */
export default function LinhaDoTempo({ resultados, geral = [], times }: { resultados: ResultadoNoTempo[]; geral?: ColocacaoGeral[]; times: Time[] }) {
    const porAno = new Map<Ano, ColocacaoGeral>(geral.map((g) => [g.ano, g]))
    const anos = [...new Set([...porAno.keys(), ...resultados.map((r) => r.ano)])].sort((a, b) => (a ?? 0) - (b ?? 0))
    const [escolhido, setEscolhido] = useState<number>()
    const atual = Math.min(escolhido ?? anos.length - 1, anos.length - 1)
    const ano = anos[atual]
    const { colocacao, obs } = porAno.get(ano) ?? {}
    const doAno = resultados.filter((r) => r.ano === ano)
    const varios = anos.length > 1
    return (
        <Secao titulo="Resultados da LEU" id="resultados" empilhada>
            {varios && <Regua anos={anos} atual={atual} escolher={setEscolhido} geral={porAno} />}
            <div id="resultados-do-ano" {...(varios && { role: 'tabpanel', 'aria-labelledby': `ano-${ano ?? 'sem-ano'}`, tabIndex: 0 })} className={cx(varios && 'mt-8 leu-md:mt-12')}>
                <div key={ano} className={cx('grid gap-6 leu-md:grid-cols-[280px_minmax(0,1fr)] leu-md:gap-12', escolhido !== undefined && 'motion-safe:animate-entrar')}>
                    <div>
                        <h3 className="m-0">
                            <span className={cx('block leading-none font-extrabold', ano ? 'num text-[64px] leu-md:text-[88px]' : 'text-2xl')}>{ano ?? 'Ano não informado'}</span>
                            {colocacao && <span className={cx('mt-2 block text-[24px] leading-tight font-bold leu-md:text-[28px]', ehTitulo(colocacao) && 'text-leu-red')}>{colocacao}</span>}
                        </h3>
                        {obs && <p className="m-0 mt-1 text-leu-gray-700">{obs}</p>}
                        <div className="mt-5 empty:hidden"><ContagemConquistas emColuna conquistas={doAno.filter(valeTrofeu)} /></div>
                    </div>
                    {doAno.length > 0 ? (
                        <ul role="list" className="m-0 list-none p-0 leu-md:columns-2 leu-md:gap-12">
                            {linhasDoAno(doAno).map(({ modalidade, itens }) => (
                                <li key={modalidade} className="grid break-inside-avoid gap-1.5 border-t border-leu-gray-200 py-3 pointer-coarse:py-1.5">
                                    {itens.map((l, j) => <Resultado key={l.nome + l.colocacao} linha={l} repete={itens[j - 1]?.nome === l.nome} times={times} />)}
                                </li>
                            ))}
                        </ul>
                    ) : <p className="m-0 max-w-none border-t border-leu-gray-200 py-3 text-leu-gray-700">Ainda não temos os resultados por modalidade deste ano.</p>}
                </div>
            </div>
        </Secao>
    )
}
