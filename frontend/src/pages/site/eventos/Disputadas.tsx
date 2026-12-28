import { useState } from 'react'
import { Link } from 'react-router-dom'
import TextoLongo from '../../../components/site/TextoLongo'
import { paginasEventos } from '../../../data/paginasEventos'
import { separarParagrafos } from '../../../lib/paragrafos'
import { cliqueSimples } from '../../../lib/transicao'
import type { ItemEvento } from './dados'
import { LogoEvento } from './componentes'
import { disputadas } from './listas'

/** Background of each logo: the TUC one is the red of its original art; the NDU file has a white background. */
const fundos: Record<string, string> = { tusca: 'bg-leu-gray-100', tuc: 'bg-[#5d0710]', ndu: 'bg-white' }

/** One competition. The whole block is the link, and pointing at any part of it turns its background red. */
function Competicao({ item: c }: { item: ItemEvento }) {
    const [indo, setIndo] = useState(false)
    return (
        // The colour goes 16px past the content (on phones, to the edges of the screen), and the content stays on the line of the title.
        <li data-indo={indo || undefined} className="relative -mx-(--gutter) -my-4 px-(--gutter) py-4 transition-colors duration-250 [--linha:transparent] [--texto:var(--color-leu-gray-200)] [--zoom:1] aceso:bg-leu-red aceso:[--texto:var(--color-leu-paper)] aceso:[--linha:currentColor] aceso:[--zoom:1.05] leu-md:-mx-4 leu-md:px-4">
            <div className="grid grid-cols-[112px_minmax(0,1fr)] items-center gap-x-5 sm:grid-cols-[180px_minmax(0,1fr)] leu-md:block">
                <span className={`row-span-2 flex aspect-square items-center justify-center overflow-hidden leu-md:aspect-[4/3] ${fundos[c.slug] ?? 'bg-leu-gray-100'}`}>
                    <LogoEvento src={c.logo} className="h-[78%] w-auto scale-(--zoom) transition-[scale] duration-500 ease-leu" />
                </span>
                <h3 className="condensada self-end text-[clamp(48px,5.6vw,80px)] leading-[0.88] leu-md:mt-6">
                    <Link to={`/campeonatos/${c.slug}`} onClick={(e) => { if (cliqueSimples(e)) setIndo(true) }} className="text-leu-paper underline decoration-(color:--linha) decoration-4 after:absolute after:inset-0">{c.nome}</Link>
                </h3>
                <span className="mt-2 block self-start text-lg font-bold leu-md:text-xl">{c.linha}</span>
            </div>
            <TextoLongo className="mt-4 text-(--texto) transition-colors duration-250">{separarParagrafos(paginasEventos[c.slug].sobre)[0]}</TextoLongo>
        </li>
    )
}

/** Competitions the LEU plays: the image of each one, what it is and how many titles the LEU has there. */
export default function Disputadas() {
    return (
        <section data-cor-menu className="on-dark bg-leu-black py-(--section-y) text-leu-paper" aria-labelledby="disputa">
            <div className="container-site">
                <h2 id="disputa">Competições que a LEU disputa</h2>
                <TextoLongo className="mt-4 text-[17px] sm:text-lg leu-md:text-xl">Contra outras universidades, as nove atléticas jogam como um time só: a Engenharia Unicamp.</TextoLongo>
                <ul className="m-0 mt-10 grid list-none gap-x-8 gap-y-10 p-0 leu-md:mt-14 leu-md:grid-cols-3 leu-lg:gap-x-12">
                    {disputadas().map((c) => <Competicao key={c.slug} item={c} />)}
                </ul>
            </div>
        </section>
    )
}
