import { Link } from 'react-router-dom'
import { campeaAtualDe } from './dados'
import Escudo from './Escudo'
import { organizados } from './listas'

/** Who is the champion today of each championship of the LEU, in the opening of /campeonatos: the answer most people come for. */
export default function CampeasDoAno() {
    return (
        <ul className="m-0 grid list-none p-0 leu-md:grid-cols-3 leu-md:gap-x-10" aria-label="Atuais campeãs">
            {organizados().map((e) => {
                const { id, ano } = campeaAtualDe(e.slug)!
                return (
                    <li key={e.slug} className="border-t border-leu-paper/25">
                        <Link to={`/campeonatos/${e.slug}`} className="group flex items-center gap-5 py-4 text-leu-paper leu-md:gap-6 leu-md:py-7">
                            <Escudo id={id} sobreEscuro className="[--tamanho:72px] leu-lg:[--tamanho:112px]" />
                            <span className="min-w-0">
                                <span className="block leading-tight text-leu-gray-200">Campeã {e.slug === 'jubileu' ? 'do' : 'da'} {e.nome} <span className="num">{ano}</span></span>
                                <span className="condensada mt-1.5 block text-[length:clamp(34px,3.6vw,52px)] leading-none underline-offset-6 group-hover:underline group-hover:decoration-3">{id}</span>
                            </span>
                        </Link>
                    </li>
                )
            })}
        </ul>
    )
}
