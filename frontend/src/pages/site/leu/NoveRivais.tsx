import type { CSSProperties } from 'react'
import { Link } from 'react-router-dom'
import { textos } from '../../../content/textos'
import { useAsync } from '../../../hooks/useAsync'
import { listarAtleticas } from '../../../services/leu'
import LogoAtletica from '../atleticas/LogoAtletica'
import { naCor } from '../atleticas/naCor'

const t = textos.home.rivais
const lista = new Intl.ListFormat('pt-BR')

/**
 * The idea of the league in one gesture: nine strips, one of the colour of each atlética, open to the sides with the scroll
 * and behind them is the one team they form. The movement is CSS (styles/base.css, .rivais): without support for it, with
 * reduced motion or on low screens, the strips come first and the photo right under them.
 */
export default function NoveRivais() {
    const atleticas = useAsync(listarAtleticas, []).dados ?? []
    return (
        <section className="rivais bg-leu-black" aria-label="Rivais nas copas, um time só fora delas">
            <div className="rivais-palco on-dark text-leu-paper">
                <div className="rivais-copas">
                    <div className="rivais-titulo bg-leu-black">
                        <div className="container-site grid gap-x-10 gap-y-2 py-7 leu-md:grid-cols-[auto_minmax(0,34ch)] leu-md:items-end leu-md:justify-between leu-md:py-8">
                            <h2 className="text-[length:clamp(38px,6.6vw,96px)] leading-[0.9]">{t.copas.titulo}</h2>
                            <p className="m-0 leading-snug text-leu-gray-200">{t.copas.texto}</p>
                        </div>
                    </div>
                    <ul className="m-0 grid list-none auto-rows-fr p-0">
                        {atleticas.map((a, i) => {
                            const { fundo, texto, filtro } = naCor(a)
                            // The strip in the middle leaves first, then the ones around it, one to each side.
                            const estilo = { '--vez': Math.abs(i - (atleticas.length - 1) / 2), '--lado': i % 2 ? 1 : -1, backgroundColor: fundo, boxShadow: `0 1px 0 ${fundo}`, color: texto } as CSSProperties
                            return (
                                <li key={a.sigla} style={estilo} className="min-h-[60px]">
                                    <Link to={`/atleticas/${a.siglaCompleta}`} className="group flex h-full items-center focus-visible:rounded-none focus-visible:shadow-[inset_0_0_0_3px_var(--color-leu-black),inset_0_0_0_6px_#fff]">
                                        <span className="container-site grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 leu-md:grid-cols-[minmax(0,5fr)_minmax(0,6fr)_auto]">
                                            <span className="condensada text-[length:min(8.4vw,4.4svh,34px)] leading-none transition-transform duration-300 ease-leu group-hover:translate-x-2 leu-md:text-[length:min(4.6vw,6.2svh,64px)]">{a.siglaCompleta}</span>
                                            <span className="text-[14px] leading-tight max-leu-md:col-start-1 max-leu-md:row-start-2 max-leu-md:mt-0.5 leu-md:text-lg leu-md:font-semibold">{lista.format(a.cursos)}</span>
                                            <LogoAtletica atletica={a} className="size-[min(44px,6svh)] max-leu-md:row-span-2 max-leu-md:row-start-1 max-leu-md:col-start-2 leu-md:size-[min(56px,7svh)]" style={filtro ? { filter: filtro } : undefined} />
                                        </span>
                                    </Link>
                                </li>
                            )
                        })}
                    </ul>
                </div>

                <div className="rivais-time relative flex min-h-[86svh] items-end overflow-hidden">
                    <picture>
                        <source media="(orientation: portrait)" srcSet="/fotos/um-time-so-celular.webp" />
                        <img src="/fotos/um-time-so.webp" alt={t.time.alt} loading="lazy" decoding="async" className="absolute inset-0 size-full object-cover object-[50%_30%]" />
                    </picture>
                    <span aria-hidden="true" className="absolute inset-x-0 bottom-0 h-[72%] bg-[linear-gradient(0deg,rgb(10_10_10/0.92)_0%,rgb(10_10_10/0.74)_34%,rgb(10_10_10/0.3)_68%,transparent_100%)]" />
                    <div className="rivais-chegada container-site relative pb-12 leu-md:pb-20">
                        <h2 className="text-[length:clamp(56px,11vw,172px)] leading-[0.88]">{t.time.titulo}</h2>
                        <p className="m-0 mt-5 max-w-[40ch] text-lg leading-snug leu-md:text-xl">{t.time.texto}</p>
                    </div>
                </div>
            </div>
        </section>
    )
}
