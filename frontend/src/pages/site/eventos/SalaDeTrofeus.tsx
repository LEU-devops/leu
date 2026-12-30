import type { CSSProperties } from 'react'
import Secao from '../../../components/site/Secao'
import { useEntradaNaTela } from '../../../hooks/useEntradaNaTela'
import { medalhaDaColocacao, type Medalha } from '../../../lib/conquistas'
import { cx } from '../../../lib/cx'
import type { Time } from '../../../types/site'
import { ContagemConquistas } from '../times/ConquistasTime'
import FileiraDeTrofeus from '../times/FileiraDeTrofeus'
import { DesenhosTrofeus } from '../times/Trofeu'
import { porModalidade, premioDe } from './dados'
import NomeDoTime from './ResultadoComLink'

/** A placing of the LEU in a championship: whose it is, as written in the data, and in which edition ("2026", "Série C 2025.2"). */
export interface TrofeuDaLeu { time: string; edicao: string; colocacao: string }

/**
 * The placings, best first. `largura` and `altura`: of the drawing of each cup, in relation to the champion's. `degrau`: how many
 * steps up it stands. `ordem`: the champion's step is in the middle, as in PodioPorColocacao.
 */
const colocacoes: { medalha: Medalha; nome: string; largura: number; altura: number; degrau: number; ordem: string }[] = [
    { medalha: 'ouro', nome: 'Campeão', largura: 1, altura: 1, degrau: 2, ordem: 'order-2' },
    { medalha: 'prata', nome: 'Vice-campeão', largura: 0.5, altura: 0.84, degrau: 1, ordem: 'order-1' },
    { medalha: 'bronze', nome: '3º lugar', largura: 0.64, altura: 0.5, degrau: 0, ordem: 'order-3' },
]

/** Width of a champion's cup and of the narrowest step, for its text to fit, in relation to the height of the row (--alto). */
const TACA = 0.76
const TEXTO = 0.95
/** The whole entrance of a row of podiums fits in 2 s, however many trophies there are. */
const ENTRE_TROFEUS = 90
const ENTRE_TODOS = 550
/** Fewer podiums without a title than this do not make a row of their own. */
const LINHA_PROPRIA = 3

/** The editions of a prize: "Feminino" 2026, 2023. `premio` is empty when the title already says it. */
type Premio = { escrito: string; premio: string; edicoes: string[] }
type Degrau = (typeof colocacoes)[number] & { premios: Premio[]; quantos: number; peso: number }
type Podio = { modalidade: string; /** The only prize of the modality, as written in the data. */ unico?: string; degraus: Degrau[]; quantos: number }

function podioDe(modalidade: string, trofeus: TrofeuDaLeu[]): Podio {
    const escritos = [...new Set(trofeus.map((t) => t.time))]
    const degraus = colocacoes
        .map((c) => {
            const daqui = trofeus.filter((t) => medalhaDaColocacao(t.colocacao) === c.medalha)
            const premios = escritos
                .map((escrito) => ({ escrito, premio: escritos.length > 1 ? premioDe(escrito).premio : '', edicoes: daqui.filter((t) => t.time === escrito).map((t) => t.edicao) }))
                .filter((p) => p.edicoes.length > 0)
            // The ones with no naipe written come first: after the others, their years would read as theirs.
            premios.sort((a, b) => Number(a.premio !== '') - Number(b.premio !== ''))
            return { ...c, premios, quantos: daqui.length, peso: Math.max(daqui.length * c.largura * TACA, TEXTO) }
        })
        .filter((d) => d.quantos > 0)
    return { modalidade, unico: escritos.length === 1 ? escritos[0] : undefined, degraus, quantos: trofeus.length }
}

/** One modality: a step for each placing, with its cups on top, and below, on the same black, its name and the editions of each placing. */
function PodioDaModalidade({ podio: { modalidade, unico, degraus }, times, atraso }: { podio: Podio; times: Time[]; atraso?: (i: number) => number }) {
    const chao = Math.min(...degraus.map((d) => d.degrau))
    const largura = (d: Degrau) => ({ flex: `${d.peso * 10} 1 calc(var(--alto) * ${d.peso})` })
    const antes = (i: number) => degraus.slice(0, i).reduce((n, d) => n + d.quantos, 0)
    const peso = degraus.reduce((n, d) => n + d.peso, 0)
    return (
        <li className="flex min-w-[calc(var(--texto)*var(--n))] flex-col" style={{ '--n': degraus.length, flex: `${peso * 10} 1 calc(var(--alto) * ${peso} * 0.86)` } as CSSProperties}>
            <div aria-hidden="true" className="flex h-(--fileira) items-end">
                {degraus.map((d, i) => (
                    <div key={d.medalha} className={cx('flex min-w-(--texto) flex-col', d.ordem)} style={largura(d)}>
                        <div className="flex items-end justify-center px-1">
                            <FileiraDeTrofeus chaves={d.premios.flatMap((p) => p.edicoes.map((e) => `${p.escrito} ${e}`))} medalha={d.medalha} largura={d.largura} atraso={atraso && ((j) => atraso(antes(i) + j))} />
                        </div>
                        <div className="bg-leu-black" style={{ height: `calc(var(--degrau) * ${d.degrau - chao})` }} />
                    </div>
                ))}
            </div>
            <div className="on-dark podio-esmaecido grow pt-3 pb-10 text-center text-leu-paper [--pe:34px] leu-md:pt-4 leu-md:pb-14 leu-md:[--pe:50px]">
                <h3 className="m-0 flex items-center justify-center px-2 font-body text-base leading-tight font-bold tracking-normal text-balance normal-case pointer-coarse:min-h-(--tap-min) leu-md:text-xl leu-md:leading-tight">
                    <NomeDoTime nome={unico ? premioDe(unico).nome : modalidade} modalidade={unico ?? modalidade} times={times} />
                </h3>
                <div className="mt-1.5 flex leu-md:mt-2.5">
                    {degraus.map((d) => (
                        <div key={d.medalha} className={cx('min-w-(--texto) px-px text-[13px] leading-snug min-[360px]:px-1 leu-md:px-2 leu-md:text-[15px]', d.ordem)} style={largura(d)}>
                            <h4 className="m-0 font-body text-[length:inherit] leading-snug font-bold tracking-normal normal-case">{d.nome}</h4>
                            <ul role="list" className="m-0 mt-0.5 flex list-none flex-wrap justify-center gap-x-4 gap-y-0.5 p-0 text-leu-gray-200">
                                {d.premios.map(({ escrito, premio, edicoes }) => (
                                    <li key={escrito} className="flex flex-wrap items-baseline justify-center gap-x-1.5">
                                        {premio && <span>{premio}</span>}
                                        {edicoes.map((e, j) => <span key={e} className="num whitespace-nowrap">{e}{j < edicoes.length - 1 && ','}</span>)}
                                    </li>
                                ))}
                            </ul>
                        </div>
                    ))}
                </div>
            </div>
        </li>
    )
}

/** The podiums side by side, as many as fit in each row, which they fill. All the rows have the height of the best placing of the list. */
function Podios({ podios, times }: { podios: Podio[]; times: Time[] }) {
    const { ref, espera } = useEntradaNaTela<HTMLUListElement>()
    const passo = Math.min(ENTRE_TROFEUS, ENTRE_TODOS / Math.max(podios.reduce((n, p) => n + p.quantos, 0) - 1, 1))
    const melhor = podios[0].degraus[0]
    return (
        <ul
            ref={ref}
            role="list"
            className="m-0 flex list-none flex-wrap gap-x-2.5 gap-y-4 p-0 [--alto:76px] [--degrau:12px] [--texto:min(100px,calc((100vw-2*var(--gutter))/3))] sm:[--alto:100px] leu-md:gap-x-5 leu-md:gap-y-6 leu-md:[--alto:120px] leu-md:[--degrau:20px] leu-md:[--texto:124px]"
            style={{ '--fileira': `calc(var(--alto) * ${melhor.altura} + var(--degrau) * ${melhor.degrau})` } as CSSProperties}
        >
            {podios.map((p, i) => {
                const antes = podios.slice(0, i).reduce((n, x) => n + x.quantos, 0)
                return <PodioDaModalidade key={p.modalidade} podio={p} times={times} atraso={espera === null ? undefined : (j) => espera + (antes + j) * passo} />
            })}
        </ul>
    )
}

/**
 * Trophy room of the LEU in a championship, with every trophy on view: a podium for each modality, with the champion's, the
 * runner-up's and the third place's cups of all its prizes (naipes, disputes, games) together, on the same black of the podium
 * of the teams. The modalities with more titles come first; the ones without a title are in rows of their own, lower.
 */
export default function SalaDeTrofeus({ trofeus, times }: { trofeus: TrofeuDaLeu[]; times: Time[] }) {
    const comTaca = trofeus.filter((t) => medalhaDaColocacao(t.colocacao))
    const quantas = (p: Podio, medalha: Medalha) => p.degraus.find((d) => d.medalha === medalha)?.quantos ?? 0
    const podios = porModalidade(comTaca, (t) => t.time)
        .map(({ modalidade, itens }) => podioDe(modalidade, itens))
        .sort((a, b) => colocacoes.reduce((antes, { medalha }) => antes || quantas(b, medalha) - quantas(a, medalha), 0))
    if (podios.length === 0) return null
    const semTitulo = podios.filter((p) => quantas(p, 'ouro') === 0)
    const listas = semTitulo.length < LINHA_PROPRIA || semTitulo.length === podios.length ? [podios] : [podios.slice(0, -semTitulo.length), semTitulo]

    return (
        <Secao titulo="Sala de troféus" id="sala-de-trofeus" empilhada aoLado={<ContagemConquistas conquistas={trofeus} />}>
            <DesenhosTrofeus />
            <div className="mt-4 grid grid-cols-[minmax(0,1fr)] gap-y-4 leu-md:mt-6 leu-md:gap-y-6">
                {listas.map((l) => <Podios key={l[0].modalidade} podios={l} times={times} />)}
            </div>
        </Secao>
    )
}
