import { Link } from 'react-router-dom'
import TextoLongo from '../../../components/site/TextoLongo'
import { paginasEventos } from '../../../data/paginasEventos'
import { separarParagrafos } from '../../../lib/paragrafos'
import { LogoEvento } from './componentes'
import { disputadas } from './listas'

/** Background of each logo: the TUC one is the red of its original art; the NDU file has a white background. */
const fundos: Record<string, string> = { tusca: 'bg-leu-gray-100', tuc: 'bg-[#5d0710]', ndu: 'bg-white' }

/** Competitions the LEU plays: the image of each one, what it is and how many titles the LEU has there. */
export default function Disputadas() {
    return (
        <section className="on-dark bg-leu-black py-(--section-y) text-leu-paper" aria-labelledby="disputa">
            <div className="container-site">
                <h2 id="disputa">Competições que a LEU disputa</h2>
                <p className="m-0 mt-4 text-lg leu-md:text-xl">Contra outras universidades, as nove atléticas jogam como um time só: a Engenharia Unicamp.</p>
                <ul className="m-0 mt-10 grid list-none gap-x-8 gap-y-10 p-0 leu-md:mt-14 leu-md:grid-cols-3 leu-lg:gap-x-12">
                    {disputadas().map((c) => (
                        <li key={c.slug}>
                            <Link to={`/campeonatos/${c.slug}`} className="group grid grid-cols-[112px_minmax(0,1fr)] items-center gap-x-5 text-leu-paper sm:grid-cols-[180px_minmax(0,1fr)] leu-md:block">
                                <span className={`row-span-2 flex aspect-square items-center leu-md:aspect-[4/3] justify-center overflow-hidden ${fundos[c.slug] ?? 'bg-leu-gray-100'}`}>
                                    <LogoEvento src={c.logo} className="h-[78%] w-auto transition-transform duration-500 ease-leu motion-safe:group-hover:scale-105" />
                                </span>
                                <h3 className="condensada self-end text-[clamp(48px,5.6vw,80px)] leu-md:mt-6 leading-[0.88] group-hover:underline group-hover:decoration-4">{c.nome}</h3>
                                <span className="mt-2 block self-start text-lg font-bold leu-md:text-xl">{c.linha}</span>
                            </Link>
                            <TextoLongo className="mt-4 text-leu-gray-200">{separarParagrafos(paginasEventos[c.slug].sobre)[0]}</TextoLongo>
                        </li>
                    ))}
                </ul>
            </div>
        </section>
    )
}
