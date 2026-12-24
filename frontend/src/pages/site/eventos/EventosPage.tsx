import { Link } from 'react-router-dom'
import Hero from '../../../components/site/Hero'
import { usePageMeta } from '../../../hooks/usePageMeta'
import { cx } from '../../../lib/cx'
import { LogoEvento } from './componentes'
import { listarItensEventos, type ItemEvento } from './dados'
import ListaEventos from './ListaEventos'

/**
 * One full-width row per competition the LEU plays: name in the condensed face and the result line on the left,
 * the logo on the right when there is one. Same behaviour as ListaEventos: the whole row is the link and turns
 * black on hover or focus.
 */
function ListaCompeticoes({ itens }: { itens: ItemEvento[] }) {
    return (
        <ul className="m-0 list-none border-b border-leu-gray-200 p-0">
            {itens.map((item) => (
                <li key={item.slug} className="border-t border-leu-gray-200">
                    <Link
                        to={`/campeonatos/${item.slug}`}
                        className="group block text-leu-black transition-colors duration-150 ease-leu hover:bg-leu-black hover:text-leu-paper focus-visible:rounded-none focus-visible:bg-leu-black focus-visible:text-leu-paper"
                    >
                        <div className="container-site grid grid-cols-[minmax(0,1fr)_auto] items-center gap-6 py-6 leu-md:gap-12 leu-md:py-7">
                            <div className="min-w-0">
                                <h3 className="condensada m-0 text-[length:clamp(32px,4.5vw,56px)] leading-[0.9]">{item.nome}</h3>
                                <p className="m-0 mt-2 text-lg text-leu-gray-700 transition-colors duration-150 ease-leu group-hover:text-leu-gray-400 group-focus-visible:text-leu-gray-400">{item.linha}</p>
                            </div>
                            <LogoEvento src={item.logo} className={cx('size-16 leu-md:size-20', item.slug === 'ndu' && 'group-hover:brightness-200 group-hover:grayscale group-hover:invert group-hover:mix-blend-lighten')} />
                        </div>
                    </Link>
                </li>
            ))}
        </ul>
    )
}

/** /campeonatos: the championships the LEU organises (same list as the home) and the competitions it plays. */
export default function EventosPage() {
    usePageMeta('Campeonatos', 'O que a LEU organiza e as competições que ela disputa, com o histórico de resultados.')
    const itens = listarItensEventos()
    return (
        <>
            <Hero tom="preto" idTitulo="hero-eventos" titulo="Campeonatos" texto="O que a LEU organiza e as competições que ela disputa, com o histórico de resultados." />
            <section className="pt-(--section-y)" aria-labelledby="organizados">
                <div className="container-site">
                    <h2 id="organizados" className="m-0 mb-10 leu-md:mb-14">Campeonatos que a LEU organiza</h2>
                </div>
                <ListaEventos itens={itens.filter((i) => i.grupo === 'organizados')} />
            </section>
            <section className="py-(--section-y)" aria-labelledby="disputa">
                <div className="container-site">
                    <h2 id="disputa" className="m-0 mb-10 leu-md:mb-14">Competições que a LEU disputa</h2>
                </div>
                <ListaCompeticoes itens={itens.filter((i) => i.grupo === 'disputa')} />
            </section>
        </>
    )
}
