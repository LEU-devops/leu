import { useEffect, useRef, type KeyboardEvent } from 'react'
import { createPortal } from 'react-dom'
import { Link, NavLink } from 'react-router-dom'
import { linkClubLeu, menuEventos, menuInstitucional } from '../../config/navegacao'
import { cx } from '../../lib/cx'
import { IconeFechar } from '../ui'
import Logo from './Logo'
import styles from './Header.module.css'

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
            <NavLink to={para} end={para === '/'} onClick={onFechar} className={({ isActive }) => cx(styles.celularLink, evento && styles.linkEvento, isActive && styles.ativo)}>
                {rotulo}
            </NavLink>
        </li>
    )

    return createPortal(
        <div ref={painelRef} id={id} className={cx(styles.celular, 'site', 'on-dark')} role="dialog" aria-modal="true" aria-label="Menu" onKeyDown={aoTeclar}>
            <div className={styles.celularTopo}>
                <Logo onClick={onFechar} />
                <button type="button" className={styles.iconeBotao} aria-label="Fechar menu" onClick={onFechar}>
                    <IconeFechar />
                </button>
            </div>
            <nav aria-label="Principal" className={styles.celularNav}>
                <p className={styles.celularGrupo}>Institucional</p>
                <ul>{menuInstitucional.map((i) => item(i.para, i.rotulo))}</ul>
                <p className={styles.celularGrupo}>Eventos</p>
                <ul>{menuEventos.map((i) => item(i.para, i.rotulo, true))}</ul>
                <Link to={linkClubLeu.para} className={styles.celularClub} onClick={onFechar}>{linkClubLeu.rotulo}</Link>
            </nav>
        </div>,
        document.body,
    )
}
