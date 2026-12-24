import { IconArrowRight } from '@tabler/icons-react'
import { Link } from 'react-router-dom'
import { listarItensEventos } from '../dados'
import Secao from './Secao'

/** The other championships, one per line, with an arrow at the end. */
export default function OutrosCampeonatos({ atual }: { atual: string }) {
    return (
        <Secao id="outros-campeonatos" titulo="Outros campeonatos">
            <ul className="m-0 list-none p-0 leu-md:-mt-5">
                {listarItensEventos().filter((i) => i.slug !== atual).map((i) => (
                    <li key={i.slug} className="border-b border-leu-gray-200 last:border-b-0">
                        <Link to={`/campeonatos/${i.slug}`} className="condensada flex items-center justify-between gap-6 py-5 text-[28px] leading-none text-leu-black hover:text-leu-red leu-md:text-[32px]">
                            {i.nome}
                            <IconArrowRight size={28} stroke={1.5} aria-hidden="true" className="shrink-0" />
                        </Link>
                    </li>
                ))}
            </ul>
        </Secao>
    )
}
