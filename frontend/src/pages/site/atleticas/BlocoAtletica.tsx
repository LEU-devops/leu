import { useRef, type CSSProperties } from 'react'
import { IconChevronRight, IconTrophy } from '@tabler/icons-react'
import { Link, useNavigate } from 'react-router-dom'
import { cliqueSimples, navegarComTransicao, podeTransicionar } from '../../../lib/transicao'
import { desenhoDoEscudo } from '../../../data/atleticas'
import { useEntradaNaTela } from '../../../hooks/useEntradaNaTela'
import type { Atletica } from '../../../types/site'
import EscudoAoLado from './EscudoAoLado'
import LogoAtletica from './LogoAtletica'
import { naCor } from './naCor'
import { campeaAgora, cursosDaAtletica } from './textoAtletica'

/**
 * Block of one atlética on its primary colour: big shield, sigla and courses (never cut), and the championship it holds. The
 * whole block is a link, and its colour grows into the top of the page. From 640px, a tall tile in the 3x3 grid: pointing at
 * it (or pressing it, on a touch screen), the shield grows and a giant one shows behind it, cut by the block. Phones: a low
 * row (shield beside the text), where nothing points, so the giant one comes out of the shield by itself when the row reaches
 * the screen, opens on the plain colour beside it and stays (`EscudoAoLado`).
 * The others are placed by the centre of their drawing (`desenhoDoEscudo`), not of their image.
 */
export default function BlocoAtletica({ atletica }: { atletica: Atletica }) {
    const navigate = useNavigate()
    const cor = useRef<HTMLSpanElement>(null)
    const logo = useRef<HTMLSpanElement>(null)
    const nome = useRef<HTMLSpanElement>(null)
    const { ref: linha, espera } = useEntradaNaTela<HTMLSpanElement>()
    const para = `/atleticas/${atletica.siglaCompleta}`
    const cursos = cursosDaAtletica(atletica)
    const campea = campeaAgora(atletica.siglaCompleta)
    const { fundo, texto, filtro } = naCor(atletica)
    const estiloEscudo = filtro ? { filter: filtro } : undefined
    // A shield that was sent by the atlética has not been measured: the middle of its image is the best guess.
    const daCasa = atletica.escudo?.url.startsWith('/logos/')
    const { x, y, diametro } = (daCasa && desenhoDoEscudo[atletica.siglaCompleta]) || { x: 0.5, y: 0.5, diametro: 1 }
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
            className="group @container relative isolate box-border flex h-full min-h-[128px] items-center gap-5 overflow-hidden rounded-none p-5 [-webkit-tap-highlight-color:transparent] sm:min-h-[340px] sm:flex-col sm:items-stretch sm:gap-6 sm:p-6 leu-md:min-h-[400px] leu-md:p-8"
        >
            <span ref={cor} aria-hidden="true" className="absolute inset-0 -z-2" style={{ backgroundColor: fundo }} />
            <EscudoAoLado ref={linha} atletica={atletica} espera={espera} className="[--centro:max(80%,calc(50%+112px))] [--comeco:max(225px,56%)] [--lado:min(68cqw,300px)] sm:hidden" />
            {campea && <Campea className="absolute top-7 left-8 max-leu-md:hidden">{campea}</Campea>}
            <span className="flex shrink-0 items-center justify-center sm:flex-1 leu-md:pt-7">
                <span className="relative block size-[88px] transition-transform duration-300 ease-leu sm:size-[128px] leu-md:size-[176px] motion-safe:sm:group-hover:-translate-y-2.5 motion-safe:sm:group-focus-visible:-translate-y-2.5">
                    {/* The giant one grows from the middle of the drawing, which is the same point in the two, and fades towards the text, which has to stay easy to read. */}
                    <span aria-hidden="true" style={{ left: `${x * 100}%`, top: `${y * 100}%` }} className="absolute -z-1 block size-0 opacity-0 transition-[opacity,scale] max-sm:hidden duration-300 ease-leu group-hover:opacity-16 group-focus-visible:opacity-16 group-active:opacity-16 motion-safe:scale-75 motion-safe:group-hover:scale-100 motion-safe:group-focus-visible:scale-100 motion-safe:group-active:scale-100">
                        <span
                            style={{ '--d': diametro, translate: `${-x * 100}% ${-y * 100}%`, '--embaixo': `linear-gradient(180deg, #000 ${y * 100 + 4}%, transparent ${y * 100 + 28}%)` } as CSSProperties}
                            className="absolute block aspect-square w-[calc(145cqw/var(--d))] [mask-image:var(--embaixo)]"
                        >
                            <LogoAtletica atletica={atletica} className="size-full" style={estiloEscudo} />
                        </span>
                    </span>
                    <span ref={logo} style={{ transformOrigin: `${x * 100}% ${y * 100}%` }} className="block size-full transition-transform duration-300 ease-elastico motion-safe:group-hover:scale-110 motion-safe:group-focus-visible:scale-110 motion-safe:group-active:scale-[1.08]">
                        <LogoAtletica atletica={atletica} className="size-full" style={estiloEscudo} />
                    </span>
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
