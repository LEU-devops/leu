import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react'
import { NavLink, useLocation } from 'react-router-dom'
import { menuEventos, menuInstitucional, type ItemMenu } from '../../config/navegacao'
import { capasTimes } from '../../data/capasTimes'
import { cx } from '../../lib/cx'
import { IconeMenu } from '../ui'
import Logo from './Logo'
import MenuCelular from './MenuCelular'
import MenuConta from './MenuConta'
import { iconeBotao } from './estilosHeader'

/** Pages that open with a full-screen hero: the header floats over the photo there. */
const ROTAS_COM_CAPA = ['/', '/atleticas', '/times', '/eventos', '/parceiros', '/social']

function temCapa(pathname: string) {
    const [, raiz = '', detalhe] = pathname.split('/')
    // A team page has a cover when the team has a photo.
    if (detalhe && raiz === 'times') return detalhe in capasTimes
    // /atleticas/:sigla and /eventos/:slug are plain pages (no cover): the header stays solid.
    if (detalhe && (raiz === 'atleticas' || raiz === 'eventos')) return false
    return ROTAS_COM_CAPA.includes('/' + raiz)
}

function Itens({ itens, evento }: { itens: ItemMenu[]; evento?: boolean }) {
    return (
        <ul className="m-0 flex list-none gap-0.5 p-0">
            {itens.map((i) => (
                <li key={i.para}>
                    <NavLink
                        to={i.para}
                        end={i.para === '/'}
                        data-aba
                        className={({ isActive }) => cx(
                            'relative z-10 inline-flex min-h-(--tap-min) items-center px-4 text-base font-semibold whitespace-nowrap transition-[opacity,transform] duration-300 ease-elastico active:scale-95',
                            evento && 'opacity-90',
                            isActive && 'opacity-100',
                        )}
                    >
                        {i.rotulo}
                    </NavLink>
                </li>
            ))}
        </ul>
    )
}

interface Pilula { x: number; w: number; pronta: boolean }

/** How long the pill stays on the last tab after the pointer leaves, before springing back to the current page. */
const ATRASO_VOLTA_MS = 420

/**
 * Tabs with one pill that slides between them: it follows the pointer or the keyboard focus, stays
 * on the last tab for a moment ("sticky") and then springs back to the current page. A red mark
 * under the current page's tab never leaves it. The overshoot easing is the elastic feel.
 */
function Abas({ sobreCapa }: { sobreCapa: boolean }) {
    const { pathname } = useLocation()
    const navRef = useRef<HTMLElement>(null)
    const [pilula, setPilula] = useState<Pilula>({ x: 0, w: 0, pronta: false })
    const [visivel, setVisivel] = useState(false)
    const [marca, setMarca] = useState<Pilula>({ x: 0, w: 0, pronta: false })
    const volta = useRef<number>(0)

    function mirar(alvo: HTMLElement | null) {
        const nav = navRef.current
        if (!nav || !alvo) { setVisivel(false); return }
        const n = nav.getBoundingClientRect()
        const a = alvo.getBoundingClientRect()
        setPilula((p) => ({ x: a.left - n.left, w: a.width, pronta: p.w > 0 }))
        setVisivel(true)
    }

    function repousar() {
        window.clearTimeout(volta.current)
        const ativa = navRef.current?.querySelector<HTMLElement>('[aria-current="page"]') ?? null
        mirar(ativa)
        const nav = navRef.current
        if (nav && ativa) {
            const n = nav.getBoundingClientRect()
            const a = ativa.getBoundingClientRect()
            setMarca((m) => ({ x: a.left - n.left, w: a.width, pronta: m.w > 0 }))
        }
    }

    /** Leaving the nav: wait a beat, so crossing the gap between tabs does not make the pill jump back. */
    function voltarDepois() {
        window.clearTimeout(volta.current)
        volta.current = window.setTimeout(repousar, ATRASO_VOLTA_MS)
    }

    useLayoutEffect(() => {
        repousar()
        const aoRedimensionar = () => repousar()
        window.addEventListener('resize', aoRedimensionar)
        document.fonts?.ready.then(repousar)
        return () => { window.removeEventListener('resize', aoRedimensionar); window.clearTimeout(volta.current) }
    }, [pathname]) // eslint-disable-line react-hooks/exhaustive-deps

    const aoEntrar = (e: React.SyntheticEvent) => {
        const aba = (e.target as HTMLElement).closest<HTMLElement>('[data-aba]')
        if (aba) { window.clearTimeout(volta.current); mirar(aba) }
    }

    return (
        <nav
            ref={navRef}
            aria-label="Principal"
            className="relative hidden items-center gap-2 leu-lg:flex"
            onPointerOver={aoEntrar}
            onFocus={aoEntrar}
            onPointerLeave={voltarDepois}
            onBlur={voltarDepois}
        >
            <span
                aria-hidden="true"
                className={cx(
                    'pointer-events-none absolute top-1/2 left-0 z-0 h-10 rounded-full',
                    pilula.pronta && 'transition-[transform,width,opacity,background-color] duration-500 ease-elastico',
                    sobreCapa ? 'bg-leu-paper/20 backdrop-blur-sm' : 'bg-leu-gray-100',
                    visivel ? 'opacity-100' : 'opacity-0',
                )}
                style={{ transform: `translate(${pilula.x}px, -50%)`, width: pilula.w }}
            />
            <span
                aria-hidden="true"
                className={cx(
                    'pointer-events-none absolute bottom-1 left-0 z-0 h-0.5 rounded-full',
                    sobreCapa ? 'bg-leu-red-on-dark' : 'bg-leu-red',
                    marca.pronta && 'transition-[transform,width,opacity] duration-500 ease-elastico',
                    marca.w > 0 ? 'opacity-100' : 'opacity-0',
                )}
                style={{ transform: `translateX(${marca.x + marca.w / 2 - 10}px)`, width: 20 }}
            />
            <Itens itens={menuInstitucional} />
            {menuEventos.length > 0 && (
                <>
                    <span className="mx-2 h-6 w-px bg-current opacity-25" aria-hidden="true" />
                    <Itens itens={menuEventos} evento />
                </>
            )}
        </nav>
    )
}

/** Header: logo, tabs, account. Over the cover photo at the top of the page, solid white once it scrolls. */
export default function Header() {
    const idMenu = useId()
    const { pathname } = useLocation()
    // Remember on which page the menu was opened: navigating closes it.
    const [menuAbertoEm, setMenuAbertoEm] = useState<string | null>(null)
    const menuAberto = menuAbertoEm === pathname
    const [rolou, setRolou] = useState(false)
    const comCapa = temCapa(pathname)
    const sobreCapa = comCapa && !rolou

    useEffect(() => {
        const atualizar = () => setRolou(window.scrollY > 24)
        atualizar()
        window.addEventListener('scroll', atualizar, { passive: true })
        return () => window.removeEventListener('scroll', atualizar)
    }, [])

    return (
        <header
            className={cx(
                'sticky top-0 z-50',
                // The cover starts at the very top: the header takes no space of its own there.
                comCapa && '-mb-(--header-h)',
                sobreCapa ? 'on-dark border-b border-transparent bg-transparent text-leu-paper before:pointer-events-none before:absolute before:inset-x-0 before:top-0 before:-z-10 before:h-[calc(100%+48px)]' : 'border-b border-leu-gray-200 bg-leu-paper text-leu-black',
                // Over a team photo the shade is lighter, so the photo shows behind the tabs.
                sobreCapa && (pathname.startsWith('/times/') ? 'before:bg-[linear-gradient(180deg,rgb(14_14_14/0.62)_0%,rgb(14_14_14/0.42)_55%,rgb(14_14_14/0)_100%)]' : 'before:bg-[linear-gradient(180deg,rgb(14_14_14/0.94)_0%,rgb(14_14_14/0.82)_55%,rgb(14_14_14/0)_100%)]'),
            )}
        >
            <div className={'container-site flex h-(--header-h) items-center justify-between gap-6'}>
                <Logo claro={sobreCapa} />

                <Abas sobreCapa={sobreCapa} />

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
    )
}
