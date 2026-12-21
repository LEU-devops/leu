import { useRef } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { cliqueSimples, navegarComTransicao, podeTransicionar } from '../../../lib/transicao'
import IconeDoEsporte from './IconeDoEsporte'
import { naipesPorExtenso, type Esporte } from './esportes'

interface Props {
    esporte: Esporte
    /** Team page it opens, with the active search kept. */
    para: string
}

/** Minimal sport card: icon, name and naipes. The whole card is a link; the icon and name grow into the team page. */
export default function CartaoEsporte({ esporte, para }: Props) {
    const navigate = useNavigate()
    const icone = useRef<HTMLSpanElement>(null)
    const nome = useRef<HTMLSpanElement>(null)

    function aoClicar(e: React.MouseEvent<HTMLAnchorElement>) {
        if (!cliqueSimples(e.nativeEvent) || !podeTransicionar()) return
        e.preventDefault()
        navegarComTransicao(() => navigate(para), [[icone.current, 'time-icone'], [nome.current, 'time-nome']])
    }

    return (
        <Link
            to={para}
            onClick={aoClicar}
            className="group box-border flex h-full min-h-[148px] flex-col justify-between rounded-lg border border-[#E3DED3] bg-white p-6 text-leu-black transition-colors duration-150 hover:border-[#C10000] sm:min-h-[168px]"
        >
            <span ref={icone} className="inline-flex w-fit text-[#C10000]"><IconeDoEsporte modalidade={esporte.nome} size={36} stroke={1.5} /></span>
            <span className="grid gap-1">
                <span ref={nome} className="condensada text-[20px] leading-[1.05] text-[#0E0E0E] transition-colors duration-150 group-hover:text-[#C10000] sm:text-2xl">{esporte.nome}</span>
                <span className="text-sm text-[#4D483F]">{naipesPorExtenso(esporte)}</span>
            </span>
        </Link>
    )
}
