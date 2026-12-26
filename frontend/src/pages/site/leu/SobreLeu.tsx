import { useState, type MouseEvent } from 'react'
import { Link } from 'react-router-dom'
import EscudoAtletica from '../../../components/site/EscudoAtletica'
import Paragrafos from '../../../components/site/Paragrafos'
import { textoCorrido } from '../../../components/site/estilosPagina'
import { useAsync } from '../../../hooks/useAsync'
import { useMediaQuery } from '../../../hooks/useMediaQuery'
import { cx } from '../../../lib/cx'
import { listarAtleticas } from '../../../services/leu'
import NumerosLeu from './NumerosLeu'
import { comCirculo, linhas, nomePiso, nomesQuadras } from './quadras'
import Rasgo from './Rasgo'
import { sobre } from './sobre'
import { tremerTela } from './tremerTela'

/** Each area of the LEU on the board and its corner (computers). */
const jogadas = [
    { id: 'times', lugar: 'leu-md:top-[9%] leu-md:left-[3.5%]' },
    { id: 'campeonatos', lugar: 'leu-md:top-[9%] leu-md:right-[3.5%]' },
    { id: 'social', lugar: 'leu-md:bottom-[9%] leu-md:left-[3.5%]' },
    { id: 'atleticas', lugar: 'leu-md:bottom-[9%] leu-md:right-[3.5%]' },
] as const

type Frente = (typeof jogadas)[number]['id']

/** Where the texts of the four corners are in the court (x, y, width, height), with room for every width from 960 px on. The lines fade there. */
const textosNaQuadra = [
    [30, 44, 292, 172],
    [878, 44, 292, 172],
    [30, 404, 292, 188],
    [878, 404, 292, 188],
] as const

/** Shields with dark parts that vanish on black: a thin white outline that follows the drawing or, when the shield has a single dark colour, its white version. */
const contornoBranco = '[filter:drop-shadow(1px_0_#fff)_drop-shadow(-1px_0_#fff)_drop-shadow(0_1px_#fff)_drop-shadow(0_-1px_#fff)]'
const noPreto: Record<string, string> = { AAAMEC: 'brightness-0 invert', AAAFEA: contornoBranco, AAAFEAGRI: contornoBranco }

/** Tactical board on a multi-sport floor: the nine atléticas round the LEU in the centre circle and each thing the league does, in the corners (computers) or below the court (upright on phones). Pointing at one lights up its court and its title; clicking the LEU makes a bear claw the screen. */
function Quadra() {
    const [ativa, setAtiva] = useState<Frente | null>(null)
    const [rasgos, setRasgos] = useState(0)
    const atleticas = useAsync(listarAtleticas, [])
    const comTextos = useMediaQuery('(min-width: 60rem)')
    const emPe = useMediaQuery('(max-width: 37.49rem)')
    const traco = comTextos ? { branco: 2, vermelho: 4, tracejado: '10 9' } : { branco: 1.5, vermelho: 3, tracejado: '7 6' }

    function rasgar(e: MouseEvent) {
        if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
        setRasgos((n) => n + 1)
        tremerTela(e.currentTarget.closest('.site'))
    }

    return (
        <div className="on-dark bg-leu-black text-leu-paper">
            <div className="container-site py-10 leu-md:py-16">
                <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                    <h2>{sobre.comoAtua}</h2>
                    <p className="m-0 text-[clamp(16px,1.6vw,20px)] leading-tight text-leu-gray-400">{sobre.interativa}</p>
                </div>
                <div className="relative mt-6 leu-md:mt-10 leu-md:h-[640px]">
                    <div className="relative aspect-[350/650] min-[37.5rem]:aspect-[100/58] leu-md:absolute leu-md:inset-0 leu-md:aspect-auto">
                        <svg viewBox={emPe ? '28 0 584 1200' : comTextos ? '0 0 1200 640' : '0 28 1200 584'} preserveAspectRatio="none" fill="none" aria-hidden="true" className="absolute inset-0 size-full">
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
                            <g mask={comTextos ? 'url(#quadra-atras-dos-textos)' : undefined} transform={emPe ? 'translate(640 0) rotate(90)' : undefined}>
                                {linhas.filter((l) => !l.soAcesa).map((l) => (
                                    <path key={l.id} d={l.d} stroke="#fff" strokeWidth={traco.branco} strokeDasharray={l.tracejada ? traco.tracejado : undefined} vectorEffect="non-scaling-stroke" opacity={ativa === null ? 0.24 : l.quadras.includes(ativa) ? 0 : 0.1} className="transition-opacity duration-200" />
                                ))}
                                {/* The lit lines are a second layer, always above the white ones. A line shared by two courts stays lit from one to the other. */}
                                {linhas.map((l) => (
                                    <path key={l.id} d={l.d} stroke="var(--color-leu-red-vivo)" strokeWidth={traco.vermelho} strokeDasharray={l.tracejada ? traco.tracejado : undefined} vectorEffect="non-scaling-stroke" opacity={ativa !== null && l.quadras.includes(ativa) ? 1 : 0} className="transition-opacity duration-200" />
                                ))}
                            </g>
                        </svg>

                        {/* Centre circle: the pieces, on its line, are the atléticas. At rest its black background keeps the court lines out, so that the LEU stands alone; the halfway line of a lit court goes through it. */}
                        <div className={cx('absolute top-1/2 left-1/2 aspect-square w-[64%] max-w-[300px] -translate-1/2 rounded-full border-2 border-white/30 transition-colors duration-200 [--escudo:15.4vw] min-[37.5rem]:w-[34%] min-[37.5rem]:[--escudo:min(8.8vw,84px)]', ativa === null ? 'bg-leu-black' : 'bg-transparent')}>
                            <span aria-hidden="true" className={cx('absolute -inset-[3px] rounded-full border-4 border-leu-red-vivo transition-opacity duration-200', ativa !== null && comCirculo.includes(ativa) ? 'opacity-100' : 'opacity-0')} />
                            <button type="button" onClick={rasgar} aria-label="LEU: rasgar a tela" className="absolute top-1/2 left-1/2 w-[54%] -translate-1/2 cursor-pointer rounded-full border-0 bg-transparent p-0 transition-transform duration-300 ease-elastico hover:scale-105 focus-visible:rounded-full active:scale-95">
                                <img src="/LEU/branco_transparente.webp" alt="LEU" width={160} height={160} loading="lazy" className="block w-full" />
                            </button>
                            <ul className="m-0 list-none p-0" aria-label={sobre.reune}>
                                {atleticas.dados?.map((a, i, todas) => {
                                    const angulo = (i / todas.length) * 2 * Math.PI - Math.PI / 2
                                    return (
                                        <li key={a.siglaCompleta} className="absolute -translate-1/2" style={{ left: `${50 + 50 * Math.cos(angulo)}%`, top: `${50 + 50 * Math.sin(angulo)}%` }}>
                                            <Link to={`/atleticas/${a.siglaCompleta}`} aria-label={a.siglaCompleta} className="flex rounded-full transition-transform duration-300 ease-elastico hover:scale-115 focus-visible:rounded-full">
                                                <EscudoAtletica atletica={a} decorativo semMoldura className={cx('[--tamanho:var(--escudo)]', noPreto[a.siglaCompleta])} />
                                            </Link>
                                        </li>
                                    )
                                })}
                            </ul>
                        </div>
                    </div>

                    <p aria-hidden="true" className={cx('condensada m-0 mt-2 max-w-none text-right text-[17px] leading-none uppercase transition-colors duration-200 leu-md:absolute leu-md:right-[1.6%] leu-md:bottom-0 leu-md:mt-0 leu-md:text-[20px]', ativa ? 'text-leu-red-vivo' : 'text-leu-gray-400')}>{ativa ? nomesQuadras[ativa] : nomePiso}</p>

                    <ul className="m-0 mt-0 list-none p-0 max-leu-md:relative">
                        {jogadas.map((j) => {
                            const f = sobre.frentes[j.id]
                            return (
                                <li key={j.id} className={cx('relative pt-9 max-leu-md:pl-9 leu-md:absolute leu-md:w-[min(265px,23%)] leu-md:pt-0', j.lugar)}>
                                    {/* Phones: the play goes down along the left side. */}
                                    <span aria-hidden="true" className="absolute top-0 bottom-0 left-2 border-l-3 border-dotted border-white/70 leu-md:hidden" />
                                    <span aria-hidden="true" className="absolute top-11 left-[3px] size-3.5 rounded-full bg-leu-red outline-3 outline-white leu-md:hidden" />
                                    <Link
                                        to={f.para}
                                        className="block text-leu-paper"
                                        onPointerEnter={() => setAtiva(j.id)}
                                        onPointerLeave={() => setAtiva(null)}
                                        onFocus={() => setAtiva(j.id)}
                                        onBlur={() => setAtiva(null)}
                                    >
                                        <h3 className={cx('condensada text-[clamp(34px,10.4vw,42px)] leading-[0.95] transition-colors duration-200 leu-md:text-[clamp(28px,3.2vw,42px)]', ativa === j.id && 'text-leu-red-vivo')}>{f.nome}</h3>
                                        <p className={cx('m-0 mt-2 leading-snug', j.id === 'social' && 'leu-md:pr-4')}>{f.texto}</p>
                                    </Link>
                                </li>
                            )
                        })}
                    </ul>

                    {/* The key starts the animation again at each click. */}
                    {rasgos > 0 && <Rasgo key={rasgos} aoTerminar={() => setRasgos(0)} />}
                </div>
            </div>
        </div>
    )
}

/** What the LEU is and what it does, right after the cover. */
export default function SobreLeu() {
    return (
        <section aria-labelledby="sobre-titulo">
            <div className="container-site py-(--section-y)">
                <div className="grid gap-x-16 gap-y-6 leu-md:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
                    <div>
                        <h2 id="sobre-titulo">{sobre.titulo}</h2>
                        <p className="m-0 mt-6 max-w-[24ch] text-[clamp(24px,2.7vw,36px)] leading-[1.2] font-bold text-pretty max-leu-md:max-w-none">{sobre.definicao}</p>
                    </div>
                    <div className="leu-md:pt-1.5"><Paragrafos texto={sobre.paragrafos} className={cx(textoCorrido, 'max-w-[56ch] leu-lg:text-xl')} /></div>
                </div>
                <NumerosLeu />
            </div>
            <Quadra />
        </section>
    )
}
