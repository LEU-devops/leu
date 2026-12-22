import { textos } from '../../../content/textos'
import ListaEventos from '../eventos/ListaEventos'
import { listarItensEventos } from '../eventos/dados'

const t = textos.home.eventos

/** Home: the events the LEU organises, one full-width row each. */
export default function EventosLeu() {
    const itens = listarItensEventos().filter((i) => i.grupo === 'organizados')
    return (
        <section className="py-(--section-y)" aria-labelledby="eventos-leu-titulo">
            <div className="container-site">
                <h2 id="eventos-leu-titulo" className="m-0 mb-10 leu-md:mb-14">{t.titulo}</h2>
            </div>
            <ListaEventos itens={itens} />
        </section>
    )
}
