import { useEffect, useRef, type KeyboardEvent } from 'react'
import { createPortal } from 'react-dom'
import { NavLink, useLocation } from 'react-router-dom'
import { convite, menuEventos, menuInstitucional } from '../../config/navegacao'
import { cx } from '../../lib/cx'
import { rolarPara, voltarAoInicio } from '../../lib/rolar'
import { Button } from '../ui'
import Logo from './Logo'

const grupo = 'm-0 mb-2 text-label font-semibold text-leu-gray-400'

interface Props {
    id: string
    aberto: boolean
    onFechar: () => void
}

/** Full-screen menu on black: the items as big as the screen allows, with a line between them, and the invitation at the end. Modal: traps focus, Escape closes, page scroll locked. */
export default function MenuCelular({ id, aberto, onFechar }: Props) {
    const painelRef = useRef<HTMLDivElement>(null)
    const { pathname } = useLocation()

    useEffect(() => {
        if (!aberto) return
        const anterior = document.body.style.overflow
        document.body.style.overflow = 'hidden'
        painelRef.current?.querySelector<HTMLElement>('a, button')?.focus()
        return () => {
            document.body.style.overflow = anterior
        }
    }, [aberto])

    if (!aberto) return null

    function aoTeclar(e: KeyboardEvent<HTMLDivElement>) {
        if (e.key === 'Escape') { onFechar(); return }
        if (e.key !== 'Tab') return
        const focaveis = Array.from(painelRef.current?.querySelectorAll<HTMLElement>('a, button') ?? [])
        if (focaveis.length === 0) return
        const primeiro = focaveis[0]
        const ultimo = focaveis[focaveis.length - 1]
        if (e.shiftKey && document.activeElement === primeiro) { e.preventDefault(); ultimo.focus() }
        else if (!e.shiftKey && document.activeElement === ultimo) { e.preventDefault(); primeiro.focus() }
    }

    const item = (para: string, rotulo: string) => (
        <li key={para} className="flex border-t border-leu-paper/25">
            {/* Going to another page closes the menu by itself, and the menu fades into that page. */}
            <NavLink to={para} end={para === '/'} onClick={(e) => { if (pathname === para) onFechar(); voltarAoInicio(e) }} className={({ isActive }) => cx('condensada relative flex min-h-12 grow items-center text-[length:min(12vw,6.6svh)] leading-[0.9] text-leu-paper', isActive && 'pl-5 before:absolute before:inset-y-[18%] before:left-0 before:w-1.5 before:bg-leu-red-vivo')}>
                {rotulo}
            </NavLink>
        </li>
    )

    return createPortal(
        <div ref={painelRef} id={id} className={'on-dark site fixed inset-0 z-100 flex animate-abrir flex-col overflow-y-auto bg-leu-black text-leu-paper'} role="dialog" aria-modal="true" aria-label="Menu" onKeyDown={aoTeclar}>
            <div className="flex h-(--header-h) shrink-0 items-center justify-between px-(--gutter)">
                <Logo claro onClick={() => pathname === '/' && onFechar()} />
                <button type="button" className="-mr-3 inline-flex min-h-(--tap-min) cursor-pointer items-center rounded-full border-0 bg-transparent px-3 text-[17px] font-semibold text-inherit" aria-label="Fechar menu" onClick={onFechar}>
                    Fechar
                </button>
            </div>
            <nav aria-label="Principal" className="flex grow flex-col px-(--gutter) pt-2 pb-[max(20px,env(safe-area-inset-bottom))] [&_ul]:m-0 [&_ul]:list-none [&_ul]:p-0">
                {menuEventos.length > 0 && <p className={grupo}>Institucional</p>}
                <ul className="grid max-h-[720px] grow auto-rows-fr">{menuInstitucional.map((i) => item(i.para, i.rotulo))}</ul>
                {menuEventos.length > 0 && (
                    <>
                        <p className={cx(grupo, 'mt-6')}>Eventos</p>
                        <ul>{menuEventos.map((i) => item(i.para, i.rotulo))}</ul>
                    </>
                )}
                <Button
                    to={convite.para}
                    larguraTotal
                    className="mt-3 min-h-15 shrink-0 text-lg"
                    // On the LEU page itself the menu closes first: it locks the scroll.
                    onClick={(e) => { if (pathname === '/') { e.preventDefault(); onFechar(); requestAnimationFrame(() => rolarPara('fazer-parte')) } }}
                >
                    {convite.rotulo}
                </Button>
            </nav>
        </div>,
        document.body,
    )
}
