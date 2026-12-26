import { Link } from 'react-router-dom'
import TextoLongo from '../../../components/site/TextoLongo'
import { capasEventos } from '../../../data/capasEventos'
import { capaCelular } from '../../../data/capasTimes'
import { paginasEventos } from '../../../data/paginasEventos'
import { cx } from '../../../lib/cx'
import ComNegrito from './ComNegrito'
import { campeaAtualDe } from './dados'
import Escudo from './Escudo'
import { organizados } from './listas'

/** One chapter for each championship: a photo that reaches the edge of the screen, one side at a time, and the text beside it. */
export default function Organizados() {
    return (
        <section className="pt-(--section-y)" aria-labelledby="organizados">
            <div className="container-site">
                <h2 id="organizados">Campeonatos que a LEU organiza</h2>
            </div>
            {organizados().map((e, i) => {
                const capa = capasEventos[e.slug]
                const aEsquerda = i % 2 === 0
                return (
                    <article key={e.slug} className="mt-10 grid gap-y-7 leu-md:mt-20 leu-md:grid-cols-2 leu-md:items-center" aria-labelledby={`capitulo-${e.slug}`}>
                        {/* The group of the COPA BIXE is wide: a lower photo on phones, so that everyone shows. */}
                        <picture className={cx(!aEsquerda && 'leu-md:order-2')}>
                            <source media="(orientation: portrait)" srcSet={capaCelular(capa.url)} />
                            <img src={capa.url} alt={capa.alt} loading="lazy" decoding="async" className={cx('block aspect-[5/4] w-full object-cover leu-md:aspect-auto leu-md:h-[min(84svh,720px)]', e.slug === 'copa-bixe' && 'max-leu-md:portrait:aspect-[3/2]')} style={{ objectPosition: `${e.slug === 'copa-eng' ? 66 : 50}% ${capa.enquadramento}%` }} />
                        </picture>
                        <div className={cx('px-(--gutter)', aEsquerda ? 'leu-md:pr-[max(var(--gutter),calc((100vw-var(--content-max))/2))] leu-md:pl-14' : 'leu-md:pr-14 leu-md:pl-[max(var(--gutter),calc((100vw-var(--content-max))/2))]')}>
                            <h3 id={`capitulo-${e.slug}`} className="condensada text-[clamp(60px,7.6vw,112px)] leading-[0.88]">{e.nome}</h3>
                            <p className="m-0 mt-5 text-xl leading-snug font-bold">{e.frase}</p>
                            <TextoLongo className="mt-4 text-lg"><ComNegrito texto={paginasEventos[e.slug].previa!} /></TextoLongo>
                            <Link to={`/atleticas/${e.campeaAtual}`} className="group mt-6 inline-flex min-h-11 items-center gap-4 text-lg text-leu-black">
                                <Escudo id={e.campeaAtual} className="[--tamanho:64px]" />
                                <span>Campeã de <span className="num">{campeaAtualDe(e.slug)!.ano}</span>: <strong className="underline-offset-4 group-hover:underline">{e.campeaAtual}</strong></span>
                            </Link>
                            <Link to={`/campeonatos/${e.slug}`} className="mt-3 flex min-h-11 w-fit items-center text-lg font-bold text-leu-red underline decoration-2 underline-offset-4 hover:decoration-4">Ver {e.slug === 'jubileu' ? 'o' : 'a'} {e.nome}</Link>
                        </div>
                    </article>
                )
            })}
        </section>
    )
}
