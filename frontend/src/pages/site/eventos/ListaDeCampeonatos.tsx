import { IconArrowRight } from '@tabler/icons-react'
import { Link } from 'react-router-dom'
import { disputadas } from './dados'
import { organizados } from './campeonatosDaLeu'

const link = 'condensada flex min-h-16 items-center justify-between gap-3 py-3 text-[24px] leading-none text-leu-black hover:text-leu-red sm:text-[28px] leu-md:text-[32px]'

/** "Outros campeonatos", the same at the end of every championship page: the other ones, with an arrow, and the way to all of them. */
export default function ListaDeCampeonatos({ atual }: { atual: string }) {
    const itens = [...[...organizados, ...disputadas()].filter((i) => i.slug !== atual).map((i) => ({ nome: i.nome, para: `/campeonatos/${i.slug}` })), { nome: 'Ver todos', para: '/campeonatos' }]
    return (
        <ul className="m-0 -mt-3 grid list-none grid-cols-2 gap-x-6 p-0 sm:grid-cols-3 leu-md:gap-x-10">
            {itens.map((i) => (
                <li key={i.para} className="border-b border-leu-gray-200">
                    <Link to={i.para} className={link}>
                        {i.nome}
                        <IconArrowRight size={24} stroke={1.75} aria-hidden="true" className="shrink-0" />
                    </Link>
                </li>
            ))}
        </ul>
    )
}
