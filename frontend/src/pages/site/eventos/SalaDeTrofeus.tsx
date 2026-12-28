import type { CSSProperties } from 'react'
import Secao from '../../../components/site/Secao'
import { useEntradaNaTela } from '../../../hooks/useEntradaNaTela'
import { cx } from '../../../lib/cx'
import type { ConquistaTime, Time } from '../../../types/site'
import { ContagemConquistas } from '../times/ConquistasTime'
import FileiraDeTrofeus from '../times/FileiraDeTrofeus'
import { DesenhosTrofeus } from '../times/Trofeu'
import NomeDoTime from './ResultadoComLink'

/** A title of the LEU in a championship: whose it is and which edition ("2026", "Série C 2025.2"). */
export interface TituloDaLeu { time: string; edicao: string }

/** Up to this many trophies fit whole in one place of the shelf. */
const POR_LUGAR = 2
/** From this many titles on, the place is one step up. */
const NO_DEGRAU = 3
/** The whole entrance fits in 2 s, however many trophies there are. */
const ENTRE_TROFEUS = 90
const ENTRE_TODOS = 550

/**
 * Places that each team takes in a shelf of `colunas`: one, or more for who has more titles. The places left in the last row
 * go, one by one, to who has the most titles for each place, so that every row is full.
 */
function lugares(titulos: number[], colunas: number): number[] {
    const vaos = titulos.map((n) => Math.min(colunas, Math.ceil(n / POR_LUGAR)))
    for (let faltam = (colunas - (vaos.reduce((a, b) => a + b, 0) % colunas)) % colunas; faltam > 0; faltam--) {
        const abertos = vaos.map((v, i) => (v < colunas ? titulos[i] / v : 0))
        vaos[abertos.indexOf(Math.max(...abertos))]++
    }
    return vaos
}

/**
 * Trophy room of the LEU in a championship: a golden cup for each title, on the same black podium as the pages of the teams.
 * Each team has its place on the shelf, the ones with more titles first, wider and one step up, with the editions written below.
 */
export default function SalaDeTrofeus({ titulos, resultados, times }: { titulos: TituloDaLeu[]; resultados: ConquistaTime[]; times: Time[] }) {
    const { ref, espera } = useEntradaNaTela<HTMLUListElement>()
    if (titulos.length === 0) return null
    const porTime = [...new Set(titulos.map((t) => t.time))]
        .map((nome) => ({ nome, edicoes: titulos.filter((t) => t.time === nome).map((t) => t.edicao) }))
        .sort((a, b) => b.edicoes.length - a.edicoes.length)
    const quantos = porTime.map((t) => t.edicoes.length)
    const [estreito, largo] = [lugares(quantos, 3), lugares(quantos, 6)]
    const passo = Math.min(ENTRE_TROFEUS, ENTRE_TODOS / Math.max(titulos.length - 1, 1))

    return (
        <Secao titulo="Sala de troféus" id="sala-de-trofeus" empilhada aoLado={<ContagemConquistas conquistas={resultados} />}>
            <DesenhosTrofeus />
            <ul ref={ref} role="list" className="m-0 mt-2 grid list-none grid-flow-row-dense grid-cols-3 gap-y-3 p-0 [--alto:76px] [--degrau:14px] sm:[--alto:112px] leu-md:mt-4 leu-md:grid-cols-6 leu-md:gap-y-4 leu-md:[--alto:120px] leu-md:[--degrau:22px]">
                {porTime.map(({ nome, edicoes }, i) => {
                    const antes = quantos.slice(0, i).reduce((a, b) => a + b, 0)
                    return (
                        <li key={nome} className="flex min-w-0 flex-col [grid-column:span_var(--vao)] leu-md:[grid-column:span_var(--vao-largo)]" style={{ '--vao': estreito[i], '--vao-largo': largo[i] } as CSSProperties}>
                            <div aria-hidden="true" className={cx('flex items-end justify-center px-[calc(var(--alto)*0.2)]', edicoes.length >= NO_DEGRAU ? 'h-(--alto)' : 'h-[calc(var(--alto)+var(--degrau))]')}>
                                <FileiraDeTrofeus chaves={edicoes} medalha="ouro" largura={1} atraso={espera === null ? undefined : (j) => espera + (antes + j) * passo} />
                            </div>
                            <div className="on-dark podio-esmaecido grow px-1.5 pt-3 pb-10 text-center text-leu-paper [--pe:34px] sm:px-3 leu-md:pt-4 leu-md:pb-14 leu-md:[--pe:50px]">
                                <h3 className="m-0 font-body text-[15px] leading-tight font-bold tracking-normal text-balance normal-case leu-md:text-lg leu-md:leading-tight"><NomeDoTime nome={nome} times={times} /></h3>
                                <p className="m-0 mt-1 flex max-w-none flex-wrap justify-center gap-x-2 text-sm leading-snug text-leu-gray-200 leu-md:text-base">
                                    {edicoes.map((e, j) => <span key={e} className="num whitespace-nowrap">{e}{j < edicoes.length - 1 && ','}</span>)}
                                </p>
                            </div>
                        </li>
                    )
                })}
            </ul>
        </Secao>
    )
}
