import { IconAward, IconMedal, IconTrophy, IconUsersGroup, type Icon as TablerIcon } from '@tabler/icons-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import Hero from '../../../components/site/Hero'
import { usePageMeta } from '../../../hooks/usePageMeta'
import { listarItensEventos, type ItemEvento } from './dados'


/** Big round emblem: the event logo when there is one, else an icon, hanging over the top of the card. */
const iconePadrao: Record<string, TablerIcon> = { 'copa-eng': IconAward, 'copa-bixe': IconTrophy, roleu: IconUsersGroup }

function Emblema({ item }: { item: ItemEvento }) {
    const [falhou, setFalhou] = useState(false)
    const Icone = iconePadrao[item.slug] ?? IconMedal
    return (
        <span className="absolute -top-[72px] left-1/2 flex size-36 -translate-x-1/2 items-center justify-center overflow-hidden rounded-full border border-[#E3DED3] bg-[#F5F1E8] text-[#C10000] sm:-top-[88px] sm:size-44" aria-hidden="true">
            {item.logo && !falhou ? (
                <img src={item.logo} alt="" width={176} height={176} className="size-full bg-white object-contain p-4" onError={() => setFalhou(true)} />
            ) : (
                <Icone size={84} stroke={1.25} />
            )}
        </span>
    )
}

function Cartao({ item }: { item: ItemEvento }) {
    return (
        <Link to={`/eventos/${item.slug}`} className="group relative flex h-full flex-col items-center rounded-lg border border-[#E3DED3] bg-white px-6 pt-[96px] pb-7 text-center text-leu-black transition-colors duration-150 hover:border-[#C10000] sm:pt-[112px]">
            <Emblema item={item} />
            <span className="condensada text-[24px] leading-[1.05] text-[#0E0E0E] transition-colors duration-150 group-hover:text-[#C10000] sm:text-[28px]">{item.nome}</span>
            {item.descricao ? <span className="mt-3 text-left text-[15px] leading-[1.6] text-[#4D483F]">{item.descricao}</span> : <span className="mt-2 text-sm text-[#4D483F]">{item.linha}</span>}
        </Link>
    )
}

function Grupo({ titulo, id, itens, colunas = 3 }: { titulo: string; id: string; itens: ItemEvento[]; colunas?: 2 | 3 }) {
    return (
        <section className="mb-12" aria-labelledby={id}>
            <h2 id={id} className="m-0 mb-6">{titulo}</h2>
            <ul className={`m-0 grid list-none grid-cols-1 gap-x-4 gap-y-4 p-0 sm:grid-cols-2 ${colunas === 3 ? 'leu-md:grid-cols-3' : ''}`}>
                {itens.map((i) => <li key={i.slug} className="pt-[72px] sm:pt-[88px]"><Cartao item={i} /></li>)}
            </ul>
        </section>
    )
}

/** /eventos: the events the LEU organises and the competitions it plays. */
export default function EventosPage() {
    usePageMeta('Eventos', 'O que a LEU organiza e as competições que ela disputa, com o histórico de resultados.')
    const itens = listarItensEventos()
    return (
        <>
            <Hero tom="vermelho" idTitulo="hero-eventos" titulo="Eventos" texto="O que a LEU organiza e as competições que ela disputa, com o histórico de resultados." />
            <div className="container-site py-(--section-y)">
                <Grupo titulo="Eventos que a LEU organiza" id="organizados" itens={itens.filter((i) => i.grupo === 'organizados')} colunas={2} />
                <Grupo titulo="Competições que a LEU disputa" id="disputa" itens={itens.filter((i) => i.grupo === 'disputa')} />
            </div>
        </>
    )
}
