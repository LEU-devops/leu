import { useRef } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { cliqueSimples, navegarComTransicao, podeTransicionar } from '../../../lib/transicao'
import type { Atletica } from '../../../types/site'
import LogoAtletica from './LogoAtletica'
import { cursosDaAtletica } from './textoAtletica'

/** Horizontal strip of one atlética: logo, name, courses and (desktop) a summary of its titles. The whole strip is a link. */
export default function FaixaAtletica({ atletica }: { atletica: Atletica }) {
    const navigate = useNavigate()
    const logo = useRef<HTMLDivElement>(null)
    const nome = useRef<HTMLSpanElement>(null)
    const para = `/atleticas/${atletica.siglaCompleta}`
    const cursos = cursosDaAtletica(atletica)
    function aoClicar(e: React.MouseEvent<HTMLAnchorElement>) {
        if (!cliqueSimples(e.nativeEvent) || !podeTransicionar()) return
        e.preventDefault()
        navegarComTransicao(() => navigate(para), [[logo.current, 'atl-logo'], [nome.current, 'atl-nome']])
    }

    return (
        <Link
            to={para}
            onClick={aoClicar}
            style={{ borderLeftColor: atletica.paleta.primaria }}
            className="box-border flex h-[88px] items-center gap-4 rounded-md border border-l-[6px] border-leu-gray-200 bg-white py-3 pr-5 pl-4 text-leu-black transition-[background-color,border-left-width,padding] duration-150 hover:border-l-[10px] hover:bg-leu-gray-100 hover:pl-3 leu-md:h-[112px] leu-md:gap-6 leu-md:pr-8 leu-md:pl-6 leu-md:hover:pl-5"
        >
            <div ref={logo} className="flex size-14 shrink-0 items-center justify-center leu-md:size-[72px]">
                <LogoAtletica atletica={atletica} className="size-full" />
            </div>
            <span className="grid min-w-0 flex-1 gap-1">
                <span ref={nome} className="condensada w-fit text-[22px] leading-none sm:text-[26px]">{atletica.siglaCompleta}</span>
                {cursos && <span className="line-clamp-1 text-[15px] text-[#4D483F] leu-md:line-clamp-2">{cursos}</span>}
            </span>
        </Link>
    )
}
