import { useRef } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { cx } from '../../../lib/cx'
import { cliqueSimples, navegarComTransicao, podeTransicionar } from '../../../lib/transicao'
import type { Atletica } from '../../../types/site'
import LogoAtletica from './LogoAtletica'
import { naCor } from './naCor'

/**
 * Block of one atlética on its primary colour. What a newcomer knows is the course, so it is the big type; the name of the
 * atlética goes beside its shield. The whole block is a link. Phones: a row; from 640px: a tile of the 3x3 grid.
 */
export default function BlocoAtletica({ atletica }: { atletica: Atletica }) {
    const navigate = useNavigate()
    const logo = useRef<HTMLSpanElement>(null)
    const nome = useRef<HTMLSpanElement>(null)
    const para = `/atleticas/${atletica.siglaCompleta}`
    const { fundo, texto, filtro } = naCor(atletica)
    const varios = atletica.cursos.length > 1
    function aoClicar(e: React.MouseEvent<HTMLAnchorElement>) {
        if (!cliqueSimples(e.nativeEvent) || !podeTransicionar()) return
        e.preventDefault()
        navegarComTransicao(() => navigate(para), [[logo.current, 'atl-logo'], [nome.current, 'atl-nome']])
    }

    return (
        <Link
            to={para}
            onClick={aoClicar}
            data-transicao-propria
            style={{ backgroundColor: fundo, color: texto }}
            className="group @container relative flex h-full min-h-[112px] items-center gap-5 px-5 py-4 focus-visible:z-1 focus-visible:rounded-none sm:aspect-[6/5] sm:min-h-0 sm:flex-col-reverse sm:items-stretch sm:justify-between sm:p-5 leu-md:p-8 leu-lg:p-10"
        >
            <span className="grid min-w-0 flex-1 gap-1.5 sm:flex-none sm:gap-2">
                {/* One course per line. */}
                <span className={cx('condensada text-[length:clamp(26px,8.6cqi,34px)] leading-[0.92] [word-spacing:var(--entre-palavras-condensada)] text-balance', varios ? 'sm:text-[length:clamp(18px,10.4cqi,54px)]' : 'sm:text-[length:clamp(30px,14.5cqi,76px)]')}>
                    {atletica.cursos.map((c, i) => <span key={c} className="block">{c}{i < atletica.cursos.length - 1 && <span className="sr-only">, </span>}</span>)}
                </span>
                <span ref={nome} className="w-fit text-base font-semibold sm:text-[length:clamp(16px,4.4cqi,22px)]">{atletica.siglaCompleta}</span>
            </span>
            <span ref={logo} className="block size-[72px] shrink-0 transition-transform duration-500 ease-leu group-hover:scale-[1.06] sm:size-[34cqi] sm:origin-top-right sm:self-end">
                <LogoAtletica atletica={atletica} className="size-full" style={filtro ? { filter: filtro } : undefined} />
            </span>
        </Link>
    )
}
