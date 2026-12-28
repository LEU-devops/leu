import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { Link } from 'react-router-dom'
import CenaDoUrsao from '../../../components/site/ursao/CenaDoUrsao'
import { cenas } from '../../../components/site/ursao/cenas'
import { cx } from '../../../lib/cx'
import { cliqueSimples } from '../../../lib/transicao'
import MarcasDeGarra from './MarcasDeGarra'
import type { Esporte } from './esportes'
import { subtituloDoTime } from './naipes'
import { useUmaGarraPorVez } from './umaGarraPorVez'

interface Props {
    /** The sport, with only the teams the naipe filter lets through. */
    esporte: Esporte
    /** Active search (?q=&naipe=), kept when going to the team. */
    search: string
    /** Place in the grid: the scenes of a row start one after the other. */
    ordem: number
    /** Its EscolhaNaipe is open: the card stays torn behind it. */
    aberto: boolean
    /** Called when the sport has more than one naipe to choose from. */
    onEscolher: (esporte: Esporte) => void
}

const cartao = 'group relative block aspect-[4/5] w-full max-[359px]:aspect-[2/3] cursor-pointer rounded-xl border-0 bg-transparent p-0 font-body text-white leu-md:aspect-square leu-lg:aspect-[4/3]'

/**
 * Card of a sport: a scene of the Ursão playing it (CenaDoUrsao), with the name and the naipes at the bottom. No photo and no athlete, and
 * every sport has the same size, the same colours and the same time of scene: none calls more than another. All of it is one click target: with
 * a single team it opens the team; with two, it asks which one (EscolhaNaipe).
 * With the mouse, the keyboard or a tap (`tocado`), the scene plays, one card at a time. Going to the team, a bear claws the card, and it
 * grows into the cover of the team, already torn.
 */
export default function CartaoEsporte({ esporte, search, ordem, aberto, onEscolher }: Props) {
    const [indo, setIndo] = useState(false)
    const { rasgado, assumir, sair, eventos } = useUmaGarraPorVez()
    const botao = useRef<HTMLButtonElement>(null)

    // The pop-up closed: the card closes too, unless the mouse or the keyboard is on it.
    const estavaAberto = useRef(false)
    useEffect(() => {
        if (estavaAberto.current && !aberto && !botao.current?.matches(window.matchMedia('(hover: hover)').matches ? ':hover, :focus-visible' : ':focus-visible')) sair()
        estavaAberto.current = aberto
    })

    const piso = cenas[esporte.chave]?.piso
    const conteudo = (
        <span data-transicao="time-foto" className="absolute inset-0 flex flex-col justify-end overflow-hidden rounded-xl bg-leu-red p-3 text-left sm:p-4 leu-md:p-5">
            <CenaDoUrsao esporte={esporte.chave} tocando={rasgado || aberto} atraso={(ordem % 3) * 160} className="absolute inset-0 size-full" />
            {/* The floor of the scenes is dark; in the ones up in the air, this shade keeps the name readable. Over grass it is lighter, for the grass to be seen. */}
            <span aria-hidden="true" style={{ '--piso': piso } as CSSProperties} className={cx('absolute inset-x-0 bottom-0 bg-linear-to-t to-transparent', piso ? 'h-[40%] from-(--piso)' : 'h-[46%] from-leu-red-fundo from-68% leu-lg:h-[36%] leu-lg:from-55%')} />
            {(indo || aberto) && <MarcasDeGarra className="marca-de-garra fill-leu-red-fundo" />}
            <span className="condensada relative text-[22px] leading-[0.95] text-balance sm:text-2xl leu-md:text-[32px]">{esporte.nome}</span>
            <span className="relative mt-1.5 text-sm leading-tight font-medium text-white/90 leu-md:text-base leu-md:leading-tight">{esporte.times.map(subtituloDoTime).join(' e ')}</span>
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
