import { useRef } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { cliqueSimples, navegarComTransicao, podeTransicionar } from '../../../lib/transicao'
import type { Time } from '../../../types/site'
import MidiaTime from './MidiaTime'
import { naipesPorExtenso, type Esporte } from './esportes'
import { subtituloDoTime } from './naipes'

interface Props {
    esporte: Esporte
    /** Team page it opens, with the active search kept. */
    para: string
    /** Team whose cover (or escudo) the tile shows. */
    capa: Time
    /** Active search (?q=&naipe=), kept when going straight to one naipe. */
    search?: string
}

/** Sport tile: 4:3 photo (or escudo on its colour) with the name on the base; below it, one link per naipe. */
export default function CartaoEsporte({ esporte, para, capa, search = '' }: Props) {
    const navigate = useNavigate()
    const midia = useRef<HTMLDivElement>(null)
    const nome = useRef<HTMLSpanElement>(null)

    function ir(e: React.MouseEvent<HTMLAnchorElement>, destino: string) {
        if (!cliqueSimples(e.nativeEvent) || !podeTransicionar()) return
        e.preventDefault()
        navegarComTransicao(() => navigate(destino), [[midia.current, 'time-capa'], [nome.current, 'time-nome']])
    }

    const variosNaipes = esporte.times.length > 1

    return (
        <div>
            <Link to={para} onClick={(e) => ir(e, para)} className="group relative block aspect-[4/3] overflow-hidden rounded-none">
                <MidiaTime
                    key={capa.id}
                    ref={midia}
                    time={capa}
                    classeEscudo="absolute left-1/2 top-[7%] h-[56%] -translate-x-1/2 sm:h-[60%]"
                    legenda={
                        <span className="block px-3 pb-3 sm:px-4 sm:pb-4 leu-md:px-5 leu-md:pb-5">
                            <span ref={nome} className="condensada block text-[20px] leading-none sm:text-[26px] leu-md:text-[32px]">{esporte.nome}</span>
                        </span>
                    }
                />
            </Link>
            {variosNaipes ? (
                <span className="flex flex-wrap gap-x-4">
                    {esporte.times.map((t) => {
                        const destino = `/times/${t.id}${search}`
                        return (
                            <Link
                                key={t.id}
                                to={destino}
                                onClick={(e) => ir(e, destino)}
                                aria-label={`${esporte.nome} ${subtituloDoTime(t)}`}
                                className="inline-flex min-h-(--tap-min) items-center text-sm font-semibold text-leu-black underline-offset-4 transition-colors duration-150 hover:text-[#C10000] hover:underline"
                            >
                                {subtituloDoTime(t)}
                            </Link>
                        )
                    })}
                </span>
            ) : (
                <span className="flex min-h-(--tap-min) items-center text-sm text-leu-gray-700">{naipesPorExtenso(esporte)}</span>
            )}
        </div>
    )
}
