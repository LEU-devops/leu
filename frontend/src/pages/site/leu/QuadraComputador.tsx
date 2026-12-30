import { useState } from 'react'
import { Link } from 'react-router-dom'
import TextoLongo from '../../../components/site/TextoLongo'
import { cx } from '../../../lib/cx'
import type { Atletica } from '../../../types/site'
import BolaDaJogada from './BolaDaJogada'
import BotaoRasgo from './BotaoRasgo'
import { VagasNaQuadra } from './botao/Preparo'
import QuadraDeFutsal from './botao/QuadraDeFutsal'
import CenaDoPonto from './CenaDoPonto'
import EscudoDaQuadra from './EscudoDaQuadra'
import { ladoDe, lugarNaEscolha, lugarNoComputador, type Escolha } from './escudosNaQuadra'
import { comCirculo, linhas, nomePiso, nomesQuadras, type Pagina } from './quadras'
import { sobre } from './sobre'
import { useJogada } from './useJogada'

/** Each area of the LEU on the board and its corner. */
const jogadas = [
    { id: 'times', lugar: 'top-[9%] left-[3.5%]' },
    { id: 'campeonatos', lugar: 'top-[9%] right-[3.5%]' },
    { id: 'social', lugar: 'bottom-[9%] left-[3.5%]' },
    { id: 'atleticas', lugar: 'bottom-[9%] right-[3.5%]' },
] as const

/** Where the texts of the four corners are in the court (x, y, width, height), with room for every width from 960 px on. The lines fade there. */
const textosNaQuadra = [
    [30, 44, 292, 172],
    [878, 44, 292, 172],
    [30, 404, 292, 188],
    [878, 404, 292, 188],
] as const

/** The court of the choice is the board in its own shape, as tall as the window lets it be (`--acima`: less the menu, in the page of the game, and `--link`, the box of the online match). The presentation stretches it, because of the texts. */
const quadraDaEscolha = 'mt-4 h-(--alto) max-w-[calc(var(--alto)*1.875)] [--alto:min(clamp(340px,calc(100svh-240px-var(--acima,0px)-var(--link,0px)),640px),calc((100vw-80px)*0.5333))] [--tamanho:min(10.8cqw,96px)]'

/** Tactical board on a multi-sport floor, from 960 px on: the nine atléticas round the LEU in the centre circle and each thing the league does, in the corners. Pointing at one lights up its court and its title, and the nine shields leave the circle to stand as the players of that sport and make a play of it (jogadas.ts). With `escolha`, it is the futsal court of the button football, without the areas and the plays: `nomes` are the two places. */
export default function QuadraComputador({ atleticas, escolha, nomes }: { atleticas: Atletica[]; escolha?: Escolha; nomes: readonly string[] }) {
    const [apontada, setApontada] = useState<Pagina | null>(null)
    const { quadra, escudos, bola, pagina: ativa } = useJogada<HTMLDivElement>('computador', atleticas.length > 0 && !escolha, escolha ? 'campeonatos' : apontada)

    return (
        <div ref={quadra} className={cx('@container relative mx-auto transition-[height,max-width,margin] duration-500 ease-leu', escolha ? quadraDaEscolha : 'mt-10 h-[640px] max-w-[1200px]')}>
            <svg data-treme viewBox="0 0 1200 640" preserveAspectRatio="none" fill="none" aria-hidden="true" className="absolute inset-0 size-full overflow-visible">
                <defs>
                    <filter id="quadra-borda-suave" filterUnits="userSpaceOnUse" x="0" y="0" width="1200" height="640">
                        <feGaussianBlur stdDeviation="8" />
                    </filter>
                    <mask id="quadra-atras-dos-textos" maskUnits="userSpaceOnUse" x="0" y="0" width="1200" height="640">
                        <path d="M0 0H1200V640H0z" fill="#fff" />
                        <g fill="#000" fillOpacity="0.86" filter="url(#quadra-borda-suave)">
                            {textosNaQuadra.map(([x, y, width, height]) => <rect key={`${x} ${y}`} x={x} y={y} width={width} height={height} />)}
                        </g>
                    </mask>
                </defs>
                <g mask="url(#quadra-atras-dos-textos)">
                    {!escolha && linhas.filter((l) => !l.soAcesa).map((l) => (
                        <path key={l.id} d={l.d} stroke="#fff" strokeWidth={2} strokeDasharray={l.tracejada ? '10 9' : undefined} vectorEffect="non-scaling-stroke" opacity={ativa === null ? 0.24 : l.quadras.includes(ativa) ? 0 : 0.1} className="transition-opacity duration-200" />
                    ))}
                    {/* The lit lines are a second layer, always above the white ones. A line shared by two courts stays lit from one to the other. */}
                    {!escolha && linhas.map((l) => (
                        <path key={l.id} d={l.d} stroke="var(--color-leu-red-vivo)" strokeWidth={4} strokeDasharray={l.tracejada ? '10 9' : undefined} vectorEffect="non-scaling-stroke" opacity={ativa !== null && l.quadras.includes(ativa) ? 1 : 0} className="transition-opacity duration-200" />
                    ))}
                </g>
                {escolha && <g strokeWidth={5} className="animate-entrar"><QuadraDeFutsal raio={150} /></g>}
            </svg>

            {/* Centre circle, with the LEU alone in it. At rest its black background keeps the court lines out; the halfway line of a lit court goes through it. */}
            <div data-treme className={cx('absolute top-1/2 left-1/2 aspect-square max-w-[300px] -translate-1/2 rounded-full border-2 transition-colors duration-200', escolha ? 'w-1/4 border-transparent' : 'w-[34%] border-white/30', ativa === null ? 'bg-leu-black' : 'bg-transparent')}>
                <span aria-hidden="true" className={cx('absolute -inset-[3px] rounded-full border-4 border-leu-red-vivo transition-opacity duration-200', !escolha && ativa !== null && comCirculo.includes(ativa) ? 'opacity-100' : 'opacity-0')} />
                <BotaoRasgo className="w-[54%]" />
            </div>

            {/* The pieces: on the line of the circle at rest, in the positions of the sport when its corner is lit. */}
            {escolha && <VagasNaQuadra atleticas={atleticas} escolha={escolha} nomes={nomes} />}
            <ul ref={escudos} className="m-0 list-none p-0" aria-label={sobre.reune}>
                {atleticas.map((a, i) => (
                    <li key={a.siglaCompleta} className="absolute top-1/2 left-1/2 transition-[translate,scale] duration-600 ease-[cubic-bezier(0.3,1.2,0.5,1)]" style={escolha ? lugarNaEscolha(i, ladoDe(escolha, i)) : lugarNoComputador(i, ativa)}>
                        <EscudoDaQuadra atletica={a} i={i} escolha={escolha} tamanho={escolha ? 'size-(--tamanho)' : '[--tamanho:min(8.8vw,92px)]'} className="transition-transform duration-300 ease-elastico hover:scale-108" />
                    </li>
                ))}
            </ul>
            <CenaDoPonto pagina={ativa} className="text-leu-red-vivo" />
            <BolaDaJogada ref={bola} pagina={ativa} className="text-leu-red-vivo" />

            {!escolha && <p aria-hidden="true" className={cx('condensada absolute right-[1.6%] bottom-0 m-0 max-w-none text-right text-[20px] leading-none uppercase transition-colors duration-200', ativa ? 'text-leu-red-vivo' : 'text-leu-gray-400')}>{ativa ? nomesQuadras[ativa] : nomePiso}</p>}

            <ul inert={!!escolha} className={cx('m-0 list-none p-0 transition-opacity duration-200', escolha && 'opacity-0')}>
                {jogadas.map((j) => {
                    const f = sobre.frentes[j.id]
                    return (
                        <li key={j.id} className={cx('absolute w-[23%] leu-lg:w-[min(288px,25%)]', j.lugar)}>
                            <Link
                                to={f.para}
                                className="block text-leu-paper"
                                onPointerEnter={() => setApontada(j.id)}
                                onPointerLeave={() => setApontada(null)}
                                onFocus={() => setApontada(j.id)}
                                onBlur={() => setApontada(null)}
                            >
                                <h3 className={cx('condensada text-[clamp(28px,3.2vw,42px)] leading-[0.95] transition-colors duration-200', ativa === j.id && 'text-leu-red-vivo')}>{f.nome}</h3>
                                <TextoLongo className="mt-2 text-base leading-snug text-leu-gray-400 leu-lg:text-[17px]">{f.texto}</TextoLongo>
                            </Link>
                        </li>
                    )
                })}
            </ul>
        </div>
    )
}
