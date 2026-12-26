import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react'
import { NavLink, useLocation } from 'react-router-dom'
import { menuEventos, menuInstitucional, type ItemMenu } from '../../config/navegacao'
import { cx } from '../../lib/cx'
import { IconeMenu } from '../ui'
import Logo from './Logo'
import MenuCelular from './MenuCelular'
import MenuConta from './MenuConta'
import { iconeBotao } from './estilosHeader'
import { temCapa } from './rotasComCapa'

/** Pages that open with a photo of their own, which shows behind the header. */
function comFotoNoTopo(pathname: string) {
    return pathname.startsWith('/times/') || /^\/campeonatos\/(copa-eng|copa-bixe|jubileu)\/?$/.test(pathname)
}

/** The page of an atlética opens on its own colour. */
const naCorDaAtletica = (pathname: string) => pathname.startsWith('/atleticas/')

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
function Abas({ sobreCapa, clara }: { sobreCapa: boolean; clara: boolean }) {
    const { pathname } = useLocation()
    const navRef = useRef<HTMLElement>(null)
    const [pilula, setPilula] = useState<Pilula>({ x: 0, w: 0, pronta: false })
    const [visivel, setVisivel] = useState(false)
    const [marca, setMarca] = useState<Pilula>({ x: 0, w: 0, pronta: false })
    const volta = useRef<number>(0)
    // On the colour of an atlética the red would fight with it, or vanish.
    const corDaMarca = sobreCapa && naCorDaAtletica(pathname) ? 'bg-current' : 'bg-leu-red-vivo'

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
                    !sobreCapa ? 'bg-leu-gray-100' : clara ? 'bg-leu-black/10' : 'bg-leu-paper/20 backdrop-blur-sm',
                    visivel ? 'opacity-100' : 'opacity-0',
                )}
                style={{ transform: `translate(${pilula.x}px, -50%)`, width: pilula.w }}
            />
            <span
                aria-hidden="true"
                className={cx(
                    'pointer-events-none absolute bottom-1 left-0 z-0 h-0.5 rounded-full',
                    corDaMarca,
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

const sombraLeve = 'before:bg-[linear-gradient(180deg,rgb(10_10_10/0.62)_0%,rgb(10_10_10/0.42)_55%,rgb(10_10_10/0)_100%)]'

/** Header: logo, tabs, account. Over the cover photo at the top of the page, solid white once the whole cover is above it. */
export default function Header() {
    const idMenu = useId()
    const { pathname } = useLocation()
    // Remember on which page the menu was opened: navigating closes it.
    const [menuAbertoEm, setMenuAbertoEm] = useState<string | null>(null)
    const menuAberto = menuAbertoEm === pathname
    const [rolou, setRolou] = useState(false)
    /** The cover is a light colour (data-capa="clara"): the letters over it are black. */
    const [clara, setClara] = useState(false)
    const headerRef = useRef<HTMLElement>(null)
    const comCapa = temCapa(pathname)
    const sobreCapa = comCapa && !rolou

    // The dark opening of the page is marked with data-capa. A page without one turns the header white as soon as it scrolls.
    useEffect(() => {
        const atualizar = () => {
            const header = headerRef.current
            if (!header) return
            const capas = [...document.querySelectorAll('[data-capa]')]
            const fim = Math.max(...capas.map((c) => c.getBoundingClientRect().bottom))
            setRolou(capas.length > 0 ? fim <= header.offsetHeight : window.scrollY > 24)
            setClara(capas.some((c) => (c as HTMLElement).dataset.capa === 'clara'))
            // The shade goes only as far as the cover, never over the white page below it.
            header.style.setProperty('--fim-capa', capas.length > 0 ? `${fim}px` : '100%')
        }
        atualizar()
        // The cover arrives with the data and changes size with the screen, without any scroll.
        const observador = new ResizeObserver(atualizar)
        observador.observe(document.body)
        window.addEventListener('scroll', atualizar, { passive: true })
        return () => {
            observador.disconnect()
            window.removeEventListener('scroll', atualizar)
        }
    }, [pathname])

    return (
        <header
            ref={headerRef}
            className={cx(
                'sticky top-0 z-50',
                // The cover starts at the very top: the header, with its 1px line, takes no space of its own there.
                comCapa && '-mb-[calc(var(--header-h)+1px)]',
                sobreCapa ? 'border-b border-transparent bg-transparent before:pointer-events-none before:absolute before:inset-x-0 before:top-0 before:-z-10 before:h-[calc(100%+48px)] before:[clip-path:inset(0_0_calc(100%-var(--fim-capa,100%))_0)]' : 'border-b border-leu-gray-200 bg-leu-paper text-leu-black',
                sobreCapa && (clara ? 'text-leu-black' : 'on-dark text-leu-paper'),
                // On team pages, LEU events and on portrait screens the shade is lighter, so the photo shows behind the header.
                // Atlética pages open on their colour: no shade, which would stain it. The contact page is all black, and the shade would fall on its title.
                sobreCapa && !naCorDaAtletica(pathname) && !pathname.startsWith('/contato') && (comFotoNoTopo(pathname) ? sombraLeve : cx('landscape:before:bg-[linear-gradient(180deg,rgb(10_10_10/0.94)_0%,rgb(10_10_10/0.82)_55%,rgb(10_10_10/0)_100%)]', 'portrait:before:bg-[linear-gradient(180deg,rgb(10_10_10/0.62)_0%,rgb(10_10_10/0.42)_55%,rgb(10_10_10/0)_100%)]')),
            )}
        >
            <div className={'container-site flex h-(--header-h) items-center justify-between gap-6'}>
                <Logo claro={sobreCapa && !clara} />

                <Abas sobreCapa={sobreCapa} clara={clara} />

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
