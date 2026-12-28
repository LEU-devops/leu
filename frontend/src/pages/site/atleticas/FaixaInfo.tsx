import { Link } from 'react-router-dom'
import TextoLongo from '../../../components/site/TextoLongo'
import { textos } from '../../../content/textos'

/** Black informative band in 3 columns. */
export default function FaixaInfo() {
    return (
        <section data-cor-menu className="on-dark bg-leu-black py-(--section-y) text-leu-paper" aria-label="Sobre as atléticas na LEU">
            <ul className="container-site mx-auto grid list-none gap-10 md:grid-cols-3 leu-md:gap-12">
                {textos.atleticas.faixa.map((item) => (
                    <li key={item.titulo}>
                        <h2 className="m-0 mb-3 text-(length:--text-h3)">{item.titulo}</h2>
                        <TextoLongo className="text-leu-gray-400">{item.texto}</TextoLongo>
                        {'link' in item && (
                            <Link to={item.link.para} className="mt-2 inline-flex min-h-(--tap-min) items-center gap-1.5 font-bold text-leu-red-on-dark underline-offset-4 hover:underline">
                                {item.link.rotulo}
                            </Link>
                        )}
                    </li>
                ))}
            </ul>
        </section>
    )
}
