import { useRef } from 'react'
import { IconChevronRight, IconTrophy } from '@tabler/icons-react'
import { Link, useNavigate } from 'react-router-dom'
import { cx } from '../../../lib/cx'
import { cliqueSimples, navegarComTransicao, podeTransicionar } from '../../../lib/transicao'
import type { Atletica } from '../../../types/site'
import LogoAtletica from './LogoAtletica'
import { naCor } from './naCor'
import { campeaAgora, cursosDaAtletica } from './textoAtletica'

/**
 * Block of one atlética on its primary colour: big shield, sigla and courses (never cut), and the championship it holds. The
 * whole block is a link, and its colour grows into the top of the page. Phones: a low row (shield beside the text); from
 * 640px: a tall tile in the 3x3 grid. Pointing at it (or pressing it, on a touch screen), the shield grows and a giant one
 * shows behind, cut by the block: right behind the other one in the middle column (`noMeio`), to the right in the other two.
 */
export default function BlocoAtletica({ atletica, noMeio }: { atletica: Atletica; noMeio?: boolean }) {
    const navigate = useNavigate()
    const cor = useRef<HTMLSpanElement>(null)
    const logo = useRef<HTMLSpanElement>(null)
    const nome = useRef<HTMLSpanElement>(null)
    const para = `/atleticas/${atletica.siglaCompleta}`
    const cursos = cursosDaAtletica(atletica)
    const campea = campeaAgora(atletica.siglaCompleta)
    const { fundo, texto, filtro } = naCor(atletica)
    const estiloEscudo = filtro ? { filter: filtro } : undefined
    function aoClicar(e: React.MouseEvent<HTMLAnchorElement>) {
        if (!cliqueSimples(e.nativeEvent) || !podeTransicionar()) return
        e.preventDefault()
        navegarComTransicao(() => navigate(para), [[cor.current, 'atl-cor'], [logo.current, 'atl-logo'], [nome.current, 'atl-nome']])
    }

    return (
        <Link
            to={para}
            onClick={aoClicar}
            data-transicao-propria
            style={{ color: texto }}
            className="group relative isolate box-border flex h-full min-h-[128px] items-center gap-5 overflow-hidden rounded-none p-5 [-webkit-tap-highlight-color:transparent] sm:min-h-[340px] sm:flex-col sm:items-stretch sm:gap-6 sm:p-6 leu-md:min-h-[400px] leu-md:p-8"
        >
            <span ref={cor} aria-hidden="true" className="absolute inset-0 -z-2" style={{ backgroundColor: fundo }} />
            {/* It fades towards the text at the foot of the tile, which has to stay easy to read. */}
            <span aria-hidden="true" className="absolute inset-0 -z-1 overflow-hidden opacity-0 transition-opacity duration-300 ease-leu group-hover:opacity-16 group-focus-visible:opacity-16 group-active:opacity-16 sm:[mask-image:linear-gradient(180deg,#000_48%,transparent_82%)]">
                <span className={cx('absolute top-1/2 right-[-18%] block aspect-square w-[78%] -translate-y-1/2 transition-[scale] duration-300 ease-leu motion-safe:scale-90 motion-safe:group-hover:scale-100 motion-safe:group-focus-visible:scale-100 motion-safe:group-active:scale-100 sm:top-[42%] sm:w-[145%]', noMeio ? 'sm:right-1/2 sm:translate-x-1/2' : 'sm:right-[-40%]')}>
                    <LogoAtletica atletica={atletica} className="size-full" style={estiloEscudo} />
                </span>
            </span>

            {campea && <Campea className="absolute top-7 left-8 max-leu-md:hidden">{campea}</Campea>}
            <span className="flex shrink-0 items-center justify-center sm:flex-1 leu-md:pt-7">
                <span ref={logo} className="block size-[88px] transition-transform duration-300 ease-elastico motion-safe:group-hover:scale-110 motion-safe:group-focus-visible:scale-110 motion-safe:group-active:scale-[1.08] sm:size-[128px] leu-md:size-[176px] motion-safe:leu-md:group-hover:-translate-y-2.5 motion-safe:leu-md:group-focus-visible:-translate-y-2.5">
                    <LogoAtletica atletica={atletica} className="size-full" style={estiloEscudo} />
                </span>
            </span>
            <span className="relative grid min-w-0 flex-1 gap-1.5 transition-transform duration-300 ease-leu sm:flex-none sm:group-hover:-translate-y-6 sm:group-focus-visible:-translate-y-6">
                <span ref={nome} className="condensada w-fit text-[28px] leading-[0.95] break-words sm:text-[32px] leu-md:text-[44px]">{atletica.siglaCompleta}</span>
                {cursos && <span className="text-[15px] leading-[1.4] sm:text-base">{cursos}</span>}
                {campea && <Campea className="mt-0.5 leu-md:hidden">{campea}</Campea>}
                <span aria-hidden="true" className="absolute top-full left-0 mt-1.5 font-bold whitespace-nowrap underline decoration-2 underline-offset-4 opacity-0 transition-opacity duration-200 group-hover:opacity-100 group-focus-visible:opacity-100 max-sm:hidden">Conhecer a {atletica.siglaCompleta}</span>
            </span>
            <IconChevronRight size={22} stroke={2} aria-hidden="true" className="shrink-0 sm:hidden" />
        </Link>
    )
}

function Campea({ children, className }: { children: string; className: string }) {
    return (
        <span className={`flex items-center gap-1.5 text-[15px] leading-tight font-bold sm:text-base ${className}`}>
            <IconTrophy size={20} stroke={1.75} aria-hidden="true" className="shrink-0" /><span className="text-balance">{children}</span>
        </span>
    )
}
