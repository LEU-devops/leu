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
    const video = useRef<HTMLVideoElement>(null)

    function ir(e: React.MouseEvent<HTMLAnchorElement>, destino: string) {
        if (!cliqueSimples(e.nativeEvent) || !podeTransicionar()) return
        e.preventDefault()
        navegarComTransicao(() => navigate(destino), [])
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
            onMouseEnter={tocar}
            onMouseLeave={parar}
            onFocus={tocar}
            onBlur={parar}
            className="group relative flex aspect-square flex-col items-center rounded-xl p-3 text-white hover:z-10 focus-within:z-10 sm:aspect-[4/3] sm:p-4"
        >
            {/* The fill alone swells past its size and settles; text and symbol are never scaled up as pixels. */}
            <span
                aria-hidden="true"
                className="absolute inset-0 overflow-hidden rounded-xl bg-leu-red ring-1 ring-white/20 transition-[transform,background-color] duration-300 ease-elastico ring-inset group-hover:scale-[1.07] group-hover:bg-leu-red-hover group-focus-within:scale-[1.07] group-focus-within:bg-leu-red-hover"
            >
                {temVideo && (
                    <video
                        ref={video}
                        src={urlAnimacao(esporte.chave)}
                        muted
                        loop
                        playsInline
                        preload="none"
                        className="absolute inset-0 size-full object-cover opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-within:opacity-100"
                    />
                )}
            </span>
            {/* Drawn at its largest size and shrunk at rest: on hover it grows back to 1:1, so it stays sharp. */}
            <span className="relative flex flex-1 items-center justify-center [&>svg]:size-14 [&>svg]:scale-[0.8] [&>svg]:transition-transform [&>svg]:duration-300 [&>svg]:ease-elastico group-hover:[&>svg]:-translate-y-1 group-hover:[&>svg]:scale-100 group-hover:[&>svg]:-rotate-12 group-focus-within:[&>svg]:-translate-y-1 group-focus-within:[&>svg]:scale-100 group-focus-within:[&>svg]:-rotate-12 sm:[&>svg]:size-24">
                <IconeDoEsporte modalidade={esporte.nome} size={96} stroke={1.25} />
            </span>
            <span className="relative grid w-full justify-items-center gap-2">
                {variosNaipes ? (
                    <span className="condensada text-lg leading-none sm:text-xl">{esporte.nome}</span>
                ) : (
                    // The name link covers the whole pop (::after), so clicking anywhere opens the team.
                    <Link
                        to={para}
                        onClick={(e) => ir(e, para)}
                        className="condensada text-lg leading-none after:absolute after:-inset-[200px] after:content-[''] sm:text-xl"
                    >
                        {esporte.nome}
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
                                    className="inline-flex min-h-9 items-center rounded-full bg-white/15 px-3 text-sm font-semibold text-white transition-[background-color,color,transform] duration-300 ease-elastico hover:-translate-y-0.5 hover:bg-white hover:text-leu-red focus-visible:bg-white focus-visible:text-leu-red active:translate-y-0"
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
