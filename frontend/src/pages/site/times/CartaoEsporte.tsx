import { useRef } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { cliqueSimples, navegarComTransicao, podeTransicionar } from '../../../lib/transicao'
import IconeDoEsporte from './IconeDoEsporte'
import { naipesPorExtenso, type Esporte } from './esportes'
import { subtituloDoTime } from './naipes'

interface Props {
    esporte: Esporte
    /** Team page it opens, with the active search kept. */
    para: string
    /** Active search (?q=&naipe=), kept when going straight to one naipe. */
    search?: string
}

/** Sport card: icon, name and naipes. Clicking the card opens the first team; with several naipes, each one is a button straight to its team. */
export default function CartaoEsporte({ esporte, para, search = '' }: Props) {
    const navigate = useNavigate()
    const icone = useRef<HTMLSpanElement>(null)
    const nome = useRef<HTMLSpanElement>(null)

    function ir(e: React.MouseEvent<HTMLAnchorElement>, destino: string) {
        if (!cliqueSimples(e.nativeEvent) || !podeTransicionar()) return
        e.preventDefault()
        navegarComTransicao(() => navigate(destino), [[icone.current, 'time-icone'], [nome.current, 'time-nome']])
    }

    const variosNaipes = esporte.times.length > 1

    return (
        <div className="group relative box-border flex h-full min-h-[148px] flex-col justify-between rounded-lg border border-leu-gray-200 bg-white p-6 text-leu-black transition-colors duration-150 hover:border-[#C10000] focus-within:border-[#C10000] sm:min-h-[168px]">
            <span ref={icone} className="inline-flex w-fit text-[#C10000]"><IconeDoEsporte modalidade={esporte.nome} size={36} stroke={1.5} /></span>
            <span className="grid gap-2">
                {/* The name link covers the whole card (::after), so clicking anywhere opens the first team. */}
                <Link
                    to={para}
                    onClick={(e) => ir(e, para)}
                    className="condensada text-[20px] leading-[1.05] text-[#0E0E0E] transition-colors duration-150 after:absolute after:inset-0 after:content-[''] group-hover:text-[#C10000] sm:text-2xl"
                >
                    <span ref={nome}>{esporte.nome}</span>
                </Link>
                {variosNaipes ? (
                    <span className="relative z-10 flex flex-wrap gap-1.5">
                        {esporte.times.map((t) => {
                            const destino = `/times/${t.id}${search}`
                            return (
                                <Link
                                    key={t.id}
                                    to={destino}
                                    onClick={(e) => ir(e, destino)}
                                    aria-label={`${esporte.nome} ${subtituloDoTime(t)}`}
                                    className="inline-flex min-h-8 items-center rounded-full border border-leu-gray-200 bg-leu-gray-100 px-3 text-sm font-semibold text-[#4D483F] transition-colors duration-150 hover:border-[#C10000] hover:bg-[#C10000] hover:text-white"
                                >
                                    {subtituloDoTime(t)}
                                </Link>
                            )
                        })}
                    </span>
                ) : (
                    <span className="inline-flex min-h-8 items-center text-sm text-[#4D483F]">{naipesPorExtenso(esporte)}</span>
                )}
            </span>
        </div>
    )
}
