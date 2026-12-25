import { useState } from 'react'
import { Link } from 'react-router-dom'
import EscudoAtletica from '../../../components/site/EscudoAtletica'
import TextoLongo from '../../../components/site/TextoLongo'
import { useAsync } from '../../../hooks/useAsync'
import { cx } from '../../../lib/cx'
import { listarAtleticas, obterBalancoSocial } from '../../../services/leu'
import { numerosSociais } from '../social/numeros'
import NumerosLeu from './NumerosLeu'
import { sobre } from './sobre'

/** Each area of the LEU on the board: its corner (computers) and the route of the play, from the circle to it, in the 1200 x 640 court. */
const jogadas = [
    { id: 'times', lugar: 'leu-md:top-[9%] leu-md:left-[3.5%]', rota: 'M455 225 C410 150 380 128 322 128', ponta: 'M340 114 L320 128 L340 142' },
    { id: 'campeonatos', lugar: 'leu-md:top-[9%] leu-md:right-[3.5%]', rota: 'M745 225 C790 150 815 128 868 128', ponta: 'M850 114 L870 128 L850 142' },
    { id: 'social', lugar: 'leu-md:bottom-[9%] leu-md:left-[3.5%]', rota: 'M455 415 C410 490 380 455 322 455', ponta: 'M340 441 L320 455 L340 469' },
    { id: 'atleticas', lugar: 'leu-md:bottom-[9%] leu-md:right-[3.5%]', rota: 'M745 415 C790 490 815 455 868 455', ponta: 'M850 441 L870 455 L850 469' },
] as const

type Frente = (typeof jogadas)[number]['id']

/** Tactical board: the nine atléticas round the LEU in the centre circle and one play to each thing the league does. */
function Quadra() {
    const [ativa, setAtiva] = useState<Frente | null>(null)
    const atleticas = useAsync(listarAtleticas, [])
    const balanco = useAsync(obterBalancoSocial, []).dados
    const alimentos = balanco && numerosSociais(balanco).alimentosKg
    return (
        <div className="on-dark bg-leu-black text-leu-paper">
            <div className="container-site py-10 leu-md:py-16">
                <h2>{sobre.comoAtua}</h2>
                <div className="relative mt-8 leu-md:mt-10 leu-md:h-[640px]">
                    <svg viewBox="0 0 1200 640" preserveAspectRatio="none" fill="none" aria-hidden="true" className="absolute inset-0 hidden size-full leu-md:block">
                        <g stroke="#fff" strokeOpacity="0.28" strokeWidth="2" vectorEffect="non-scaling-stroke">
                            <path d="M1 1H1199V639H1V1M600 1V125M600 515V639" />
                            <path d="M1 254H130V394H1M1199 254H1070V394H1199" />
                            <path d="M130 284A46 46 0 0 1 130 364M1070 284A46 46 0 0 0 1070 364" />
                        </g>
                        {jogadas.map((j) => (
                            <g key={j.id} stroke={ativa === j.id ? 'var(--color-leu-red-vivo)' : '#fff'} strokeWidth={ativa === j.id ? 5 : 3} strokeLinecap="round" strokeLinejoin="round" className="transition-[stroke,stroke-width] duration-200">
                                <path d={j.rota} strokeDasharray="2 11" />
                                <path d={j.ponta} />
                            </g>
                        ))}
                    </svg>

                    {/* Centre circle: the pieces are the atléticas. */}
                    <div className="relative mx-auto aspect-square w-full max-w-[390px] rounded-full border-2 border-white/30 leu-md:absolute leu-md:top-1/2 leu-md:left-1/2 leu-md:-translate-1/2">
                        <img src="/LEU/branco_transparente.webp" alt="LEU" width={160} height={160} loading="lazy" className="absolute top-1/2 left-1/2 w-[36%] -translate-1/2" />
                        <ul className="m-0 list-none p-0" aria-label={sobre.reune}>
                            {atleticas.dados?.map((a, i, todas) => {
                                const angulo = (i / todas.length) * 2 * Math.PI - Math.PI / 2
                                return (
                                    <li key={a.siglaCompleta} className="absolute -translate-1/2" style={{ left: `${50 + 41 * Math.cos(angulo)}%`, top: `${50 + 41 * Math.sin(angulo)}%` }}>
                                        <Link to={`/atleticas/${a.siglaCompleta}`} aria-label={a.siglaCompleta} className="block rounded-full transition-transform duration-300 ease-elastico hover:scale-115 focus-visible:rounded-full">
                                            <EscudoAtletica atletica={a} decorativo className="border-0 [--tamanho:clamp(60px,18vw,76px)]" />
                                        </Link>
                                    </li>
                                )
                            })}
                        </ul>
                    </div>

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
                                        className="group block text-leu-paper"
                                        onPointerEnter={() => setAtiva(j.id)}
                                        onPointerLeave={() => setAtiva(null)}
                                        onFocus={() => setAtiva(j.id)}
                                        onBlur={() => setAtiva(null)}
                                    >
                                        <h3 className="condensada text-[clamp(34px,10.4vw,42px)] leading-[0.95] leu-md:text-[clamp(28px,3.2vw,42px)]">{f.nome}</h3>
                                        <p className="m-0 mt-2 leading-snug">
                                            {j.id === 'social' && balanco && alimentos ? <>Arrecadou <strong className="whitespace-nowrap">{alimentos.escrito} {alimentos.unidade}</strong> de alimentos em {balanco.ano}, junto com as atléticas.</> : f.texto}
                                        </p>
                                        <span className="mt-2 inline-flex min-h-8 items-center font-bold underline decoration-2 underline-offset-4 group-hover:decoration-4">{f.acao}</span>
                                    </Link>
                                </li>
                            )
                        })}
                    </ul>
                </div>
            </div>
        </div>
    )
}

/** What the LEU is and what it does, right after the cover. */
export default function SobreLeu() {
    return (
        <section aria-labelledby="sobre-titulo">
            <div className="container-site grid gap-x-14 gap-y-6 py-(--section-y) leu-md:grid-cols-[2fr_3fr]">
                <h2 id="sobre-titulo">{sobre.titulo}</h2>
                <div>
                    <p className="m-0 text-[clamp(24px,2.7vw,36px)] leading-[1.2] font-bold text-pretty">{sobre.definicao}</p>
                    <TextoLongo className="mt-6 text-lg">{sobre.origem}</TextoLongo>
                    <TextoLongo className="mt-4 text-lg">{sobre.paraQue}</TextoLongo>
                </div>
                <NumerosLeu />
            </div>
            <Quadra />
        </section>
    )
}
