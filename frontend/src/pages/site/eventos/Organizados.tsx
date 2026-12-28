import { IconArrowRight } from '@tabler/icons-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import TextoLongo from '../../../components/site/TextoLongo'
import { capasEventos } from '../../../data/capasEventos'
import { capaCelular } from '../../../data/capasTimes'
import { paginasEventos } from '../../../data/paginasEventos'
import { cx } from '../../../lib/cx'
import { cliqueSimples } from '../../../lib/transicao'
import ComNegrito from './ComNegrito'
import { organizados, type EventoOrganizado } from './campeonatosDaLeu'

/** The colour that each championship already has in the home page (CampeonatosLeu). The grey is a step darker, to show on the white of this one. */
const cores: Record<EventoOrganizado['slug'], string> = {
    'copa-eng': 'aceso:bg-leu-black aceso:text-leu-paper aceso:[--acao:var(--color-leu-paper)] aceso:[--focus-ring:var(--focus-ring-dark)]',
    'copa-bixe': 'aceso:bg-leu-red aceso:text-leu-paper aceso:[--acao:var(--color-leu-paper)] aceso:[--focus-ring:var(--focus-ring-dark)]',
    jubileu: 'aceso:bg-leu-gray-200 aceso:[--acao:var(--color-leu-black)]',
}

/**
 * One championship: a photo that reaches the edge of the screen and the text beside it (on phones, only the sentence: the rest is
 * on its page). The whole section is the link: pointing at any part of it changes its colour, and the photo comes a little closer.
 */
function Capitulo({ evento: e, fotoAEsquerda }: { evento: EventoOrganizado; fotoAEsquerda: boolean }) {
    const [indo, setIndo] = useState(false)
    const capa = capasEventos[e.slug]
    return (
        <article
            data-indo={indo || undefined}
            className={cx('relative grid gap-y-7 py-5 transition-colors duration-250 [--acao:var(--color-leu-red)] [--seta:0] [--traco:2px] [--zoom:1] aceso:[--seta:1] aceso:[--traco:4px] aceso:[--zoom:1.035] leu-md:grid-cols-2 leu-md:items-center leu-md:py-10', cores[e.slug])}
            aria-labelledby={`capitulo-${e.slug}`}
        >
            {/* The group of the COPA BIXE is wide: a lower photo on phones, so that everyone shows. */}
            <picture className={cx('block overflow-hidden', !fotoAEsquerda && 'leu-md:order-2')}>
                <source media="(orientation: portrait)" srcSet={capaCelular(capa.url)} />
                <img src={capa.url} alt={capa.alt} loading="lazy" decoding="async" className={cx('block aspect-[5/4] w-full scale-(--zoom) object-cover transition-[scale] duration-500 ease-leu leu-md:aspect-auto leu-md:h-[min(84svh,720px)]', e.slug === 'copa-bixe' && 'max-leu-md:portrait:aspect-[3/2]')} style={{ objectPosition: `${e.slug === 'copa-eng' ? 66 : 50}% ${capa.enquadramento}%` }} />
            </picture>
            <div className={cx('px-(--gutter)', fotoAEsquerda ? 'leu-md:pr-[max(var(--gutter),calc((100vw-var(--content-max))/2))] leu-md:pl-14' : 'leu-md:pr-14 leu-md:pl-[max(var(--gutter),calc((100vw-var(--content-max))/2))]')}>
                <h3 id={`capitulo-${e.slug}`} className="condensada text-[clamp(60px,7.6vw,112px)] leading-[0.88]">{e.nome}</h3>
                <TextoLongo className="mt-5 text-xl leading-snug font-bold">{e.frase}</TextoLongo>
                <TextoLongo className="mt-4 text-lg max-sm:hidden"><ComNegrito texto={paginasEventos[e.slug].previa!} /></TextoLongo>
                {/* The only link of the section, stretched over all of it. */}
                <Link
                    to={`/campeonatos/${e.slug}`}
                    onClick={(ev) => { if (cliqueSimples(ev)) setIndo(true) }}
                    className="mt-3 flex min-h-11 w-fit items-center gap-2 text-lg font-bold text-(--acao) underline decoration-(length:--traco) underline-offset-4 transition-colors duration-250 after:absolute after:inset-0 sm:mt-5"
                >
                    Ver {e.slug === 'jubileu' ? 'o' : 'a'} {e.nome}
                    <IconArrowRight size={24} stroke={2.25} aria-hidden="true" className="translate-x-[calc((var(--seta)-1)*10px)] opacity-(--seta) transition-[translate,opacity] duration-250 ease-leu" />
                </Link>
            </div>
        </article>
    )
}

/** The championships of the LEU, one chapter for each, with the photo on one side at a time. */
export default function Organizados() {
    return (
        <section className="pt-(--section-y)" aria-labelledby="organizados">
            <div className="container-site mb-5 leu-md:mb-10">
                <h2 id="organizados">Campeonatos que a LEU organiza</h2>
            </div>
            {organizados.map((e, i) => <Capitulo key={e.slug} evento={e} fotoAEsquerda={i % 2 === 0} />)}
        </section>
    )
}
