import { useRef } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { escudosMonocromaticos } from '../../../data/atleticas'
import { textoSobre } from '../../../lib/contraste'
import { cliqueSimples, navegarComTransicao, podeTransicionar } from '../../../lib/transicao'
import type { Atletica } from '../../../types/site'
import LogoAtletica from './LogoAtletica'
import { cursosDaAtletica } from './textoAtletica'

/**
 * Block of one atlética on its primary colour: big shield, sigla and courses (never cut). The whole block
 * is a link. Phones: a low row (shield beside the text); from 640px: a tall tile in the 3x3 grid.
 */
export default function BlocoAtletica({ atletica }: { atletica: Atletica }) {
    const navigate = useNavigate()
    const logo = useRef<HTMLSpanElement>(null)
    const nome = useRef<HTMLSpanElement>(null)
    const para = `/atleticas/${atletica.siglaCompleta}`
    const cursos = cursosDaAtletica(atletica)
    const fundo = atletica.paleta.primaria
    const texto = textoSobre(fundo)
    // One-colour shield in the block colour: redrawn in the text colour so it does not vanish.
    const filtro = escudosMonocromaticos.has(atletica.sigla) ? (texto === '#FFFFFF' ? 'brightness(0) invert(1)' : 'brightness(0)') : undefined
    function aoClicar(e: React.MouseEvent<HTMLAnchorElement>) {
        if (!cliqueSimples(e.nativeEvent) || !podeTransicionar()) return
        e.preventDefault()
        navegarComTransicao(() => navigate(para), [[logo.current, 'atl-logo'], [nome.current, 'atl-nome']])
    }

    return (
        <Link
            to={para}
            onClick={aoClicar}
            style={{ backgroundColor: fundo, color: texto }}
            className="group box-border flex h-full min-h-[128px] items-center gap-5 rounded-none p-5 sm:min-h-[340px] sm:flex-col sm:items-stretch sm:gap-6 sm:p-6 leu-md:min-h-[400px] leu-md:p-8"
        >
            <span className="flex shrink-0 items-center justify-center sm:flex-1">
                <span ref={logo} className="block size-[88px] transition-transform duration-200 ease-out group-hover:scale-[1.04] sm:size-[128px] leu-md:size-[176px]">
                    <LogoAtletica atletica={atletica} className="size-full" style={filtro ? { filter: filtro } : undefined} />
                </span>
            </span>
            <span className="grid min-w-0 flex-1 gap-1.5 sm:flex-none">
                <span ref={nome} className="condensada w-fit text-[28px] leading-[0.95] break-words sm:text-[32px] leu-md:text-[44px]">{atletica.siglaCompleta}</span>
                {cursos && <span className="text-[15px] leading-[1.4] sm:text-base">{cursos}</span>}
            </span>
        </Link>
    )
}
