import { useId, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { linkClubLeu, menuEventos, menuInstitucional, type ItemMenu } from '../../config/navegacao'
import { cx } from '../../lib/cx'
import { IconeMenu } from '../ui'
import Logo from './Logo'
import MenuCelular from './MenuCelular'
import MenuConta from './MenuConta'
import { iconeBotao } from './estilosHeader'

function Itens({ itens, evento }: { itens: ItemMenu[]; evento?: boolean }) {
    return (
        <ul className="m-0 flex list-none gap-0.5 p-0">
            {itens.map((i) => (
                <li key={i.para}>
                    <NavLink to={i.para} end={i.para === '/'} className={({ isActive }) => cx(
                            'relative inline-flex min-h-(--tap-min) items-center px-[11px] text-[15px] font-semibold whitespace-nowrap',
                            // Underline bar: gray on hover, red on the current page
                            'after:absolute after:inset-x-[11px] after:bottom-1.5 after:h-[3px] after:rounded-xs after:bg-transparent after:transition-colors after:duration-160 after:ease-leu hover:after:bg-leu-gray-700',
                            evento ? 'text-leu-red-on-dark' : 'text-white',
                            isActive && 'after:bg-leu-red hover:after:bg-leu-red',
                        )}>
                        {i.rotulo}
                    </NavLink>
                </li>
            ))}
        </ul>
    )
}

/** Fixed black header: logo, two menu groups, account. Below 1200px: logo, account icon, menu button. */
export default function Header() {
    const idMenu = useId()
    const { pathname } = useLocation()
    // Remember on which page the menu was opened: navigating closes it.
    const [menuAbertoEm, setMenuAbertoEm] = useState<string | null>(null)
    const menuAberto = menuAbertoEm === pathname

    return (
        <header className={'on-dark sticky top-0 z-50 bg-leu-black text-white'}>
            <div className={'container-site flex h-(--header-h) items-center justify-between gap-6'}>
                <Logo />

                <nav aria-label="Principal" className="hidden items-center gap-2 leu-lg:flex">
                    <Itens itens={menuInstitucional} />
                    <span className="mx-2 h-6 w-px bg-leu-gray-700" aria-hidden="true" />
                    <Itens itens={menuEventos} evento />
                </nav>

                <div className="hidden items-center gap-5 leu-lg:flex">
                    <Link to={linkClubLeu.para} className="inline-flex min-h-(--tap-min) items-center text-sm font-semibold whitespace-nowrap text-white underline-offset-4 hover:underline">{linkClubLeu.rotulo}</Link>
                    <MenuConta />
                </div>

                <div className="flex items-center gap-1 leu-lg:hidden">
                    <MenuConta compacto />
                    <button
                        type="button"
                        className={iconeBotao}
                        aria-label="Abrir menu"
                        aria-expanded={menuAberto}
                        aria-controls={idMenu}
                        onClick={() => setMenuAbertoEm(pathname)}
                    >
                        <IconeMenu />
                    </button>
                </div>
            </div>
            <MenuCelular id={idMenu} aberto={menuAberto} onFechar={() => setMenuAbertoEm(null)} />
        </header>
    )
}
