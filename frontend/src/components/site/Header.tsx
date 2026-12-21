import { useId, useState } from 'react'
import { NavLink, useLocation } from 'react-router-dom'
import { menuEventos, menuInstitucional, type ItemMenu } from '../../config/navegacao'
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
                            'relative inline-flex min-h-(--tap-min) items-center px-[11px] text-base font-medium whitespace-nowrap',
                            // Underline bar: gray on hover, red on the current page
                            'after:absolute after:inset-x-[11px] after:bottom-1.5 after:h-0.5 after:rounded-none after:bg-transparent after:transition-colors after:duration-160 after:ease-leu hover:after:bg-leu-gray-200',
                            evento ? 'text-leu-red' : 'text-leu-black',
                            isActive && 'after:bg-leu-black hover:after:bg-leu-black',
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
        <>
        <div className="hidden bg-leu-gray-100 text-xs font-medium text-leu-black leu-lg:block">
            <div className="container-site flex h-9 items-center justify-between">
                <p className="m-0">Liga das Engenharias da Unicamp · desde 2005</p>
                <a href="https://www.instagram.com/leu.unicamp/" className="underline-offset-4 hover:underline" target="_blank" rel="noopener noreferrer">@leu.unicamp<span className="sr-only"> (abre em nova aba)</span></a>
            </div>
        </div>
        <header className={'sticky top-0 z-50 border-b border-leu-gray-200 bg-white text-leu-black'}>
            <div className={'container-site flex h-(--header-h) items-center justify-between gap-6'}>
                <Logo />

                <nav aria-label="Principal" className="hidden items-center gap-2 leu-lg:flex">
                    <Itens itens={menuInstitucional} />
                    <span className="mx-2 h-6 w-px bg-leu-gray-200" aria-hidden="true" />
                    <Itens itens={menuEventos} evento />
                </nav>

                <div className="hidden items-center gap-5 leu-lg:flex">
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
        </>
    )
}
