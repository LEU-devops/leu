import { Link } from 'react-router-dom'
import { textos } from '../../../content/textos'
import Escudo from '../eventos/Escudo'
import { organizados } from '../eventos/listas'

const blocos = [
    { fundo: 'on-dark bg-leu-black text-leu-paper', escuro: true },
    { fundo: 'on-dark bg-leu-red text-leu-paper', escuro: true },
    { fundo: 'bg-leu-gray-100 text-leu-black', escuro: false },
]

/** One block of colour for each championship of the LEU, with the current champion. */
export default function CampeonatosLeu() {
    return (
        <section aria-labelledby="campeonatos-titulo">
            <h2 id="campeonatos-titulo" className="container-site pt-(--section-y) pb-10 leu-md:pb-14">{textos.home.eventos.titulo}</h2>
            <ul className="m-0 grid list-none p-0 leu-md:grid-cols-3">
                {organizados().map((e, i) => (
                    <li key={e.slug} className={blocos[i].fundo}>
                        <Link to={`/campeonatos/${e.slug}`} className="group flex h-full flex-col p-(--gutter) py-10 focus-visible:rounded-none focus-visible:shadow-[inset_0_0_0_5px_var(--color-leu-red),inset_0_0_0_8px_#fff] leu-md:min-h-[540px] leu-md:py-12">
                            <h3 className="condensada text-[clamp(60px,18vw,96px)] leading-[0.85] group-hover:underline group-hover:decoration-4 leu-md:text-[clamp(56px,7vw,108px)]">{e.nome}</h3>
                            <p className="m-0 mt-4 max-w-[26ch] text-lg">{e.frase}</p>
                            <span className="mt-10 flex items-center gap-5 leu-md:mt-auto">
                                <Escudo id={e.campeaAtual} sobreEscuro={blocos[i].escuro} className="[--tamanho:96px] leu-lg:[--tamanho:132px]" />
                                <span>
                                    Atual campeã
                                    <span className="condensada block text-[32px] leading-none">{e.campeaAtual}</span>
                                </span>
                            </span>
                        </Link>
                    </li>
                ))}
            </ul>
        </section>
    )
}
