import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { cliqueSimples } from '../../../lib/transicao'
import IconeDoEsporte from './IconeDoEsporte'
import MarcasDeGarra from './MarcasDeGarra'
import type { Esporte } from './esportes'
import { subtituloDoTime } from './naipes'
import { useUmaGarraPorVez } from './umaGarraPorVez'

interface Props {
    /** The sport, with only the teams the naipe filter lets through. */
    esporte: Esporte
    /** Active search (?q=&naipe=), kept when going to the team. */
    search: string
    /** Its EscolhaNaipe is open: the card stays torn behind it. */
    aberto: boolean
    /** Called when the sport has more than one naipe to choose from. */
    onEscolher: (esporte: Esporte) => void
}

const cartao = 'group relative block aspect-square w-full cursor-pointer rounded-xl border-0 bg-transparent p-0 font-body text-white hover:z-10 focus-visible:z-10 sm:aspect-[4/3]'

/**
 * Sport pop: red, with the sport's white symbol, its name and naipes. All of it is one click target: with a
 * single team it opens the team; with two, it asks which one (EscolhaNaipe).
 * With the mouse, the keyboard or a tap (`tocado`), a bear claws it, one card at a time: three marks open onto a darker red, and the symbol hops.
 * Going to the team, the whole card grows into its cover, already torn.
 */
export default function CartaoEsporte({ esporte, search, aberto, onEscolher }: Props) {
    const [indo, setIndo] = useState(false)
    const { rasgado, assumir, sair, eventos } = useUmaGarraPorVez()
    const botao = useRef<HTMLButtonElement>(null)

    // The pop-up closed: the card closes too, unless the mouse or the keyboard is on it.
    const estavaAberto = useRef(false)
    useEffect(() => {
        if (estavaAberto.current && !aberto && !botao.current?.matches(window.matchMedia('(hover: hover)').matches ? ':hover, :focus-visible' : ':focus-visible')) sair()
        estavaAberto.current = aberto
    })

    const conteudo = (
        <span data-transicao="time-foto" className="absolute inset-0 flex flex-col items-center p-3 sm:p-4">
            {/* The fill alone swells past its size; text and symbol are never scaled up as pixels. */}
            <span aria-hidden="true" className="absolute inset-0 overflow-hidden rounded-xl bg-leu-red transition-transform duration-200 ease-out tocado:scale-[1.03]">
                <MarcasDeGarra className="marca-de-garra fill-leu-red-fundo" />
            </span>
            <span className="relative flex flex-1 items-center justify-center transition-transform duration-200 ease-[cubic-bezier(0.34,1.8,0.64,1)] tocado:-translate-y-2 tocado:-rotate-8 [&>svg]:size-12 sm:[&>svg]:size-20">
                <IconeDoEsporte modalidade={esporte.nome} size={80} stroke={1.25} />
            </span>
            <span className="condensada relative text-center text-lg leading-none text-balance sm:text-xl">{esporte.nome}</span>
            <span className="relative mt-2 text-center text-sm leading-tight text-white/85 tocado:text-white">{esporte.times.map(subtituloDoTime).join(' e ')}</span>
        </span>
    )

    if (esporte.times.length > 1) {
        return (
            <button ref={botao} type="button" aria-haspopup="dialog" data-tocado={aberto || rasgado ? 'sim' : undefined} className={cartao} {...eventos} onClick={() => { assumir(); onEscolher(esporte) }}>
                {conteudo}
            </button>
        )
    }
    return (
        <Link to={{ pathname: `/times/${esporte.times[0].id}`, search }} data-tocado={indo ? 'indo' : rasgado ? 'sim' : undefined} className={cartao} {...eventos} onClick={(e) => { if (cliqueSimples(e)) { assumir(); setIndo(true) } }}>
            {conteudo}
        </Link>
    )
}
