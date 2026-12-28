import { IconArrowRight, IconPlus } from '@tabler/icons-react'
import { Link } from 'react-router-dom'
import TextoLongo from '../../../components/site/TextoLongo'
import { Button, IconeInstagram } from '../../../components/ui'
import { textos } from '../../../content/textos'
import { useMediaQuery } from '../../../hooks/useMediaQuery'
import { urlInstagram } from '../../../lib/formato'
import { organizados } from '../eventos/listas'

const t = textos.social.participar
type Campanha = (typeof t.campanhas)[number]

const nomeDoCampeonato = Object.fromEntries(organizados().map((e) => [e.slug, e.nome]))
const titulo = 'condensada text-[length:clamp(26px,3.2vw,40px)] leading-[0.95]'

/** What to bring, what is not accepted and the championship of a campaign, and who to look for next. */
function Detalhes({ c }: { c: Campanha }) {
    const passo = t.passos[c.passo]
    return (
        <>
            <dl className="m-0 grid gap-x-6 gap-y-3 sm:grid-cols-[136px_minmax(0,1fr)] sm:gap-y-2.5 [&_dd]:m-0 [&_dt]:font-bold max-sm:[&_dd]:-mt-2.5">
                <dt>{t.rotulos[c.rotulo]}</dt>
                <dd><TextoLongo>{c.texto}</TextoLongo></dd>
                {'naoVale' in c && (
                    <>
                        <dt>{t.rotulos.naoVale}</dt>
                        <dd><TextoLongo>{c.naoVale}</TextoLongo></dd>
                    </>
                )}
                <dt>{t.rotulos.onde}</dt>
                <dd className="flex flex-wrap gap-x-5">
                    {c.campeonatos.map((slug) => (
                        <Link key={slug} to={`/campeonatos/${slug}`} className="toque underline underline-offset-4 hover:text-leu-red">{nomeDoCampeonato[slug]}</Link>
                    ))}
                </dd>
            </dl>
            <Link to={passo.para} className="mt-2 inline-flex min-h-11 items-center gap-2 font-bold text-leu-red underline decoration-2 underline-offset-4 hover:decoration-4">
                {passo.rotulo} <IconArrowRight size={20} stroke={2} aria-hidden="true" />
            </Link>
        </>
    )
}

/**
 * How to take part: each campaign with what to bring, what is not accepted, the championship it goes with and the next step.
 * On phones the campaigns are a list that opens and closes, with the first one open.
 */
export default function Participar() {
    const celular = useMediaQuery('(max-width: 639px)')
    return (
        <section id="participar" tabIndex={-1} className="scroll-mt-[-16px] focus:shadow-none focus:outline-none py-(--section-y)" aria-labelledby="participar-titulo">
            <div className="container-site grid gap-x-16 gap-y-10 leu-md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
                <div className="transition-[top] duration-300 ease-leu leu-md:sticky leu-md:top-[calc(var(--menu-topo)+32px)] leu-md:self-start">
                    <h2 id="participar-titulo">{t.titulo}</h2>
                    <TextoLongo className="mt-4 max-w-[44ch] text-[17px] sm:text-lg">{t.texto}</TextoLongo>
                    <div className="mt-7 flex flex-wrap gap-3 max-sm:flex-col">
                        <Button to={t.passos.social.para}>{t.passos.social.rotulo}</Button>
                        <Button href={urlInstagram(textos.liga.instagram)} target="_blank" rel="noopener noreferrer" variante="contorno" icone={<IconeInstagram tamanho={18} />}>
                            {t.instagram}<span className="sr-only"> (abre em nova aba)</span>
                        </Button>
                    </div>
                </div>
                <ul className="m-0 list-none p-0">
                    {t.campanhas.map((c, i) => (
                        <li key={c.titulo} className="border-t border-leu-gray-200 max-sm:last:border-b sm:py-7 sm:first:border-t-0 sm:first:pt-0 sm:last:pb-0">
                            {celular ? (
                                <details open={i === 0} className="group">
                                    <summary className="flex min-h-16 cursor-pointer list-none items-center justify-between gap-4 py-3 [&::-webkit-details-marker]:hidden">
                                        <h3 className={titulo}>{c.titulo}</h3>
                                        <IconPlus size={24} stroke={1.75} aria-hidden="true" className="shrink-0 transition-transform duration-200 group-open:rotate-45" />
                                    </summary>
                                    <div className="pt-1 pb-4"><Detalhes c={c} /></div>
                                </details>
                            ) : (
                                <>
                                    <h3 className={titulo}>{c.titulo}</h3>
                                    <div className="mt-4"><Detalhes c={c} /></div>
                                </>
                            )}
                        </li>
                    ))}
                </ul>
            </div>
        </section>
    )
}
