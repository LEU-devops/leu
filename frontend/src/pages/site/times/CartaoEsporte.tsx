import { useRef } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { cliqueSimples, navegarComTransicao, podeTransicionar } from '../../../lib/transicao'
import { esportesComAnimacao, urlAnimacao } from './animacoes'
import IconeDoEsporte from './IconeDoEsporte'
import { naipesPorExtenso, type Esporte } from './esportes'
import { subtituloDoTime } from './naipes'

interface Props {
    esporte: Esporte
    /** Team page it opens when the sport has a single naipe, with the active search kept. */
    para: string
    /** Active search (?q=&naipe=), kept when going to a naipe's team. */
    search?: string
}

/**
 * Sport pop: red, with the sport's white symbol, its name and, when there are two naipes, a button for each.
 * With two naipes the pop itself goes nowhere (no naipe is preferred): only the buttons open a team.
 * With one naipe the whole pop is the link. On hover (and keyboard focus) the pop swells past its size and settles
 * (the site's overshoot easing), the symbol grows and tilts, and the sport's looping animation plays, if it has one.
 */
export default function CartaoEsporte({ esporte, para, search = '' }: Props) {
    const navigate = useNavigate()
    const pop = useRef<HTMLDivElement>(null)
    const nome = useRef<HTMLSpanElement>(null)
    const video = useRef<HTMLVideoElement>(null)

    function ir(e: React.MouseEvent<HTMLAnchorElement>, destino: string) {
        if (!cliqueSimples(e.nativeEvent) || !podeTransicionar()) return
        e.preventDefault()
        navegarComTransicao(() => navigate(destino), [[pop.current, 'time-capa'], [nome.current, 'time-nome']])
    }

    function tocar() {
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
        void video.current?.play().catch(() => undefined)
    }
    function parar() {
        const v = video.current
        if (!v) return
        v.pause()
        v.currentTime = 0
    }

    const variosNaipes = esporte.times.length > 1
    const temVideo = esportesComAnimacao.has(esporte.chave)

    return (
        <div
            ref={pop}
            onMouseEnter={tocar}
            onMouseLeave={parar}
            onFocus={tocar}
            onBlur={parar}
            className="group relative flex aspect-square flex-col items-center overflow-hidden rounded-xl bg-leu-red p-3 text-white ring-1 ring-white/20 transition-[transform,background-color] duration-300 ease-elastico ring-inset hover:z-10 hover:scale-[1.07] hover:bg-leu-red-hover focus-within:z-10 focus-within:scale-[1.07] focus-within:bg-leu-red-hover sm:aspect-[4/3] sm:p-4"
        >
            {temVideo && (
                <video
                    ref={video}
                    src={urlAnimacao(esporte.chave)}
                    muted
                    loop
                    playsInline
                    preload="none"
                    aria-hidden="true"
                    className="absolute inset-0 size-full object-cover opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-within:opacity-100"
                />
            )}
            <span className="relative flex flex-1 items-center justify-center transition-transform duration-300 ease-elastico group-hover:scale-[1.35] group-hover:-rotate-12 group-focus-within:scale-[1.35] group-focus-within:-rotate-12 [&>svg]:size-12 sm:[&>svg]:size-[72px]">
                <IconeDoEsporte modalidade={esporte.nome} size={72} stroke={1.25} />
            </span>
            <span className="relative grid w-full justify-items-center gap-2">
                {variosNaipes ? (
                    <span ref={nome} className="condensada text-lg leading-none sm:text-xl">{esporte.nome}</span>
                ) : (
                    // The name link covers the whole pop (::after), so clicking anywhere opens the team.
                    <Link
                        to={para}
                        onClick={(e) => ir(e, para)}
                        className="condensada text-lg leading-none after:absolute after:-inset-[200px] after:content-[''] sm:text-xl"
                    >
                        <span ref={nome}>{esporte.nome}</span>
                    </Link>
                )}
                {variosNaipes ? (
                    <span className="flex flex-wrap justify-center gap-1.5">
                        {esporte.times.map((t) => {
                            const destino = `/times/${t.id}${search}`
                            return (
                                <Link
                                    key={t.id}
                                    to={destino}
                                    onClick={(e) => ir(e, destino)}
                                    aria-label={`${esporte.nome} ${subtituloDoTime(t)}`}
                                    className="inline-flex min-h-9 items-center rounded-full bg-white/15 px-3 text-sm font-semibold text-white transition-[background-color,color,transform] duration-300 ease-elastico hover:scale-110 hover:bg-white hover:text-leu-red focus-visible:bg-white focus-visible:text-leu-red active:scale-95"
                                >
                                    {subtituloDoTime(t)}
                                </Link>
                            )
                        })}
                    </span>
                ) : (
                    <span className="text-sm text-white/85">{naipesPorExtenso(esporte)}</span>
                )}
            </span>
        </div>
    )
}
