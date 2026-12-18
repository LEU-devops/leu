import { useId, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { linkClubLeu, menuEventos, menuInstitucional, type ItemMenu } from '../../config/navegacao'
import { cx } from '../../lib/cx'
import { IconeMenu } from '../ui'
import Logo from './Logo'
import MenuCelular from './MenuCelular'
import MenuConta from './MenuConta'
import styles from './Header.module.css'

function Itens({ itens, evento }: { itens: ItemMenu[]; evento?: boolean }) {
    return (
        <ul className={styles.grupo}>
            {itens.map((i) => (
                <li key={i.para}>
                    <NavLink to={i.para} end={i.para === '/'} className={({ isActive }) => cx(styles.link, evento && styles.linkEvento, isActive && styles.ativo)}>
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
        <header className={cx(styles.header, 'on-dark')}>
            <div className={cx('container', styles.barra)}>
                <Logo />

                <nav aria-label="Principal" className={styles.nav}>
                    <Itens itens={menuInstitucional} />
                    <span className={styles.divisor} aria-hidden="true" />
                    <Itens itens={menuEventos} evento />
                </nav>

                <div className={styles.direita}>
                    <Link to={linkClubLeu.para} className={styles.linkClub}>{linkClubLeu.rotulo}</Link>
                    <MenuConta />
                </div>

                <div className={styles.direitaCelular}>
                    <MenuConta compacto />
                    <button
                        type="button"
                        className={styles.iconeBotao}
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
