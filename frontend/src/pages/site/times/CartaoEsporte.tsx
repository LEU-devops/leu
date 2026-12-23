import { Link } from 'react-router-dom'
import IconeDoEsporte from './IconeDoEsporte'
import type { Esporte } from './esportes'
import { subtituloDoTime } from './naipes'

interface Props {
    /** The sport, with only the teams the naipe filter lets through. */
    esporte: Esporte
    /** Active search (?q=&naipe=), kept when going to the team. */
    search: string
    /** Called when the sport has more than one naipe to choose from. */
    onEscolher: (esporte: Esporte) => void
}

const cartao = 'group relative flex aspect-square w-full cursor-pointer flex-col items-center rounded-xl border-0 bg-transparent p-3 font-body text-white hover:z-10 focus-visible:z-10 sm:aspect-[4/3] sm:p-4'

/**
 * Sport pop: red, with the sport's white symbol, its name and naipes. All of it is one click target: with a
 * single team it opens the team; with two, it asks which one (EscolhaNaipe).
 */
export default function CartaoEsporte({ esporte, search, onEscolher }: Props) {
    const conteudo = (
        <>
            {/* The fill alone swells past its size; text and symbol are never scaled up as pixels. The symbol hops and tilts. */}
            <span aria-hidden="true" className="absolute inset-0 rounded-xl bg-leu-red transition-[transform,background-color] duration-200 ease-out group-hover:scale-[1.03] group-hover:bg-leu-red-hover group-focus-visible:bg-leu-red-hover group-active:bg-leu-red-hover" />
            <span className="relative flex flex-1 items-center justify-center transition-transform duration-300 ease-[cubic-bezier(0.34,1.8,0.64,1)] group-hover:-translate-y-1.5 group-hover:-rotate-8 group-focus-visible:-translate-y-1.5 group-focus-visible:-rotate-8 [&>svg]:size-12 sm:[&>svg]:size-20">
                <IconeDoEsporte modalidade={esporte.nome} size={80} stroke={1.25} />
            </span>
            <span className="condensada relative text-center text-lg leading-none text-balance sm:text-xl">{esporte.nome}</span>
            <span className="relative mt-2 text-center text-sm leading-tight text-white/85">{esporte.times.map(subtituloDoTime).join(' e ')}</span>
        </>
    )

    if (esporte.times.length > 1) {
        return <button type="button" aria-haspopup="dialog" className={cartao} onClick={() => onEscolher(esporte)}>{conteudo}</button>
    }
    return <Link to={{ pathname: `/times/${esporte.times[0].id}`, search }} className={cartao}>{conteudo}</Link>
}
