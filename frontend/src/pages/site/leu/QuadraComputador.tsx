import { useState } from 'react'
import { Link } from 'react-router-dom'
import TextoLongo from '../../../components/site/TextoLongo'
import EscudoAtletica from '../../../components/site/EscudoAtletica'
import { useAsync } from '../../../hooks/useAsync'
import { cx } from '../../../lib/cx'
import { listarAtleticas } from '../../../services/leu'
import BolaDaJogada from './BolaDaJogada'
import BotaoRasgo from './BotaoRasgo'
import CenaDoPonto from './CenaDoPonto'
import { lugarNoComputador, noPreto } from './escudosNaQuadra'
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

/** Tactical board on a multi-sport floor, from 960 px on: the nine atléticas round the LEU in the centre circle and each thing the league does, in the corners. Pointing at one lights up its court and its title, and the nine shields leave the circle to stand as the players of that sport and make a play of it (jogadas.ts). */
export default function QuadraComputador() {
    const [apontada, setApontada] = useState<Pagina | null>(null)
    const atleticas = useAsync(listarAtleticas, [])
    const { quadra, escudos, bola, pagina: ativa } = useJogada<HTMLDivElement>('computador', !!atleticas.dados?.length, apontada)

    return (
        <div ref={quadra} className="@container relative mt-10 h-[640px]">
            <svg data-treme viewBox="0 0 1200 640" preserveAspectRatio="none" fill="none" aria-hidden="true" className="absolute inset-0 size-full">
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
                    {linhas.filter((l) => !l.soAcesa).map((l) => (
                        <path key={l.id} d={l.d} stroke="#fff" strokeWidth={2} strokeDasharray={l.tracejada ? '10 9' : undefined} vectorEffect="non-scaling-stroke" opacity={ativa === null ? 0.24 : l.quadras.includes(ativa) ? 0 : 0.1} className="transition-opacity duration-200" />
                    ))}
                    {/* The lit lines are a second layer, always above the white ones. A line shared by two courts stays lit from one to the other. */}
                    {linhas.map((l) => (
                        <path key={l.id} d={l.d} stroke="var(--color-leu-red-vivo)" strokeWidth={4} strokeDasharray={l.tracejada ? '10 9' : undefined} vectorEffect="non-scaling-stroke" opacity={ativa !== null && l.quadras.includes(ativa) ? 1 : 0} className="transition-opacity duration-200" />
                    ))}
                </g>
            </svg>

            {/* Centre circle, with the LEU alone in it. At rest its black background keeps the court lines out; the halfway line of a lit court goes through it. */}
            <div data-treme className={cx('absolute top-1/2 left-1/2 aspect-square w-[34%] max-w-[300px] -translate-1/2 rounded-full border-2 border-white/30 transition-colors duration-200', ativa === null ? 'bg-leu-black' : 'bg-transparent')}>
                <span aria-hidden="true" className={cx('absolute -inset-[3px] rounded-full border-4 border-leu-red-vivo transition-opacity duration-200', ativa !== null && comCirculo.includes(ativa) ? 'opacity-100' : 'opacity-0')} />
                <BotaoRasgo className="w-[54%]" />
            </div>

            {/* The pieces: on the line of the circle at rest, in the positions of the sport when its corner is lit. */}
            <ul ref={escudos} className="m-0 list-none p-0" aria-label={sobre.reune}>
                {atleticas.dados?.map((a, i) => (
                    <li key={a.siglaCompleta} className="absolute top-1/2 left-1/2 transition-[translate] duration-600 ease-[cubic-bezier(0.3,1.2,0.5,1)]" style={lugarNoComputador(i, ativa)}>
                        <Link to={`/atleticas/${a.siglaCompleta}`} aria-label={a.siglaCompleta} className="flex rounded-full transition-transform duration-300 ease-elastico hover:scale-115 focus-visible:rounded-full">
                            <EscudoAtletica atletica={a} decorativo semMoldura className={cx('[--tamanho:min(8.8vw,84px)]', noPreto[a.siglaCompleta])} />
                        </Link>
                    </li>
                ))}
            </ul>
            <CenaDoPonto pagina={ativa} className="text-leu-red-vivo" />
            <BolaDaJogada ref={bola} pagina={ativa} className="text-leu-red-vivo" />

            <p aria-hidden="true" className={cx('condensada absolute right-[1.6%] bottom-0 m-0 max-w-none text-right text-[20px] leading-none uppercase transition-colors duration-200', ativa ? 'text-leu-red-vivo' : 'text-leu-gray-400')}>{ativa ? nomesQuadras[ativa] : nomePiso}</p>

            <ul className="m-0 list-none p-0">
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
