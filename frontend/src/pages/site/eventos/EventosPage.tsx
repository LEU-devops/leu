import { usePageMeta } from '../../../hooks/usePageMeta'
import CampeasDoAno from './CampeasDoAno'
import Disputadas from './Disputadas'
import MuralDasCampeas from './MuralDasCampeas'
import Organizados from './Organizados'

const texto = 'Três campeonatos são da LEU, entre as atléticas. Nos outros, as nove jogam juntas contra outras universidades.'

/** /campeonatos: who is the champion today, the championships the LEU organises, every champion so far and the competitions it plays. */
export default function EventosPage() {
    usePageMeta('Campeonatos', texto)
    return (
        <>
            <section data-capa className="on-dark bg-leu-black pt-(--header-h) text-leu-paper" aria-labelledby="hero-eventos">
                <div className="container-site pt-10 pb-6 leu-md:pt-16 leu-md:pb-8">
                    <h1 id="hero-eventos" className="m-0">Campeonatos</h1>
                    <p className="m-0 mt-4 max-w-[56ch] text-lg leading-[1.5] text-leu-gray-200 leu-md:text-xl">{texto}</p>
                    <div className="mt-10 leu-md:mt-16"><CampeasDoAno /></div>
                </div>
            </section>
            <Organizados />
            <MuralDasCampeas />
            <Disputadas />
        </>
    )
}
