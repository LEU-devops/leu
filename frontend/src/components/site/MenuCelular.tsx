import { useEffect, useRef, type KeyboardEvent } from 'react'
import { createPortal } from 'react-dom'
import { NavLink } from 'react-router-dom'
import { menuEventos, menuInstitucional } from '../../config/navegacao'
import { cx } from '../../lib/cx'
import { IconeFechar } from '../ui'
import Logo from './Logo'
import { iconeBotao } from './estilosHeader'

const grupo = 'm-0 mb-2 text-label font-semibold text-leu-gray-700'

interface Props {
    id: string
    aberto: boolean
    onFechar: () => void
}

/** Full-screen mobile menu with both groups. Modal: traps focus, Escape closes, page scroll locked. */
export default function MenuCelular({ id, aberto, onFechar }: Props) {
    const painelRef = useRef<HTMLDivElement>(null)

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

    const item = (para: string, rotulo: string, evento = false) => (
        <li key={para}>
            <NavLink to={para} end={para === '/'} onClick={onFechar} className={({ isActive }) => cx('-ml-[15px] flex min-h-[52px] items-center border-l-3 pl-3 font-display text-[34px] font-extrabold', rotulo === 'JubiLEU' ? 'normal-case' : 'uppercase', evento ? 'text-leu-red' : 'text-leu-black', isActive ? 'border-leu-black' : 'border-transparent')}>
                {rotulo}
            </NavLink>
        </li>
    )

    return createPortal(
        <div ref={painelRef} id={id} className={'site fixed inset-0 z-100 flex flex-col overflow-y-auto bg-leu-paper text-leu-black'} role="dialog" aria-modal="true" aria-label="Menu" onKeyDown={aoTeclar}>
            <div className="flex h-(--header-h) shrink-0 items-center justify-between px-(--gutter)">
                <Logo onClick={onFechar} />
                <button type="button" className={iconeBotao} aria-label="Fechar menu" onClick={onFechar}>
                    <IconeFechar />
                </button>
            </div>
            <nav aria-label="Principal" className="px-(--gutter) pt-4 pb-10 [&_ul]:m-0 [&_ul]:mb-6 [&_ul]:list-none [&_ul]:p-0">
                <p className={grupo}>Institucional</p>
                <ul>{menuInstitucional.map((i) => item(i.para, i.rotulo))}</ul>
                {menuEventos.length > 0 && (
                    <>
                        <p className={grupo}>Eventos</p>
                        <ul>{menuEventos.map((i) => item(i.para, i.rotulo, true))}</ul>
                    </>
                )}
            </nav>
        </div>,
        document.body,
    )
}
