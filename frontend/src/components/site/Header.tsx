import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react'
import { NavLink, useLocation } from 'react-router-dom'
import { itemAoVivo, menuEventos, menuInstitucional, type ItemMenu } from '../../config/navegacao'
import { useMediaQuery } from '../../hooks/useMediaQuery'
import { cx } from '../../lib/cx'
import { menuSeguro, voltarAoInicio } from '../../lib/rolar'
import { IconeMenu } from '../ui'
import AoVivo from './AoVivo'
import Logo from './Logo'
import MenuCelular from './MenuCelular'
import MenuConta from './MenuConta'
import { iconeBotao } from './estilosHeader'
import { corDoMenu, type CorDoMenu } from './corDoMenu'
import { temCapa } from './rotasComCapa'

const aba = 'relative z-10 inline-flex min-h-(--tap-min) items-center px-4 text-base font-semibold whitespace-nowrap transition-[opacity,transform] duration-300 ease-elastico active:scale-95'

/** Red that reads on the block under the menu: the brand red on white, the red for dark on black and on the photos, the text colour on red and on an atlética. */
function vermelhoAoVivo(cor: CorDoMenu): string | undefined {
    if (cor.tipo === 'branco') return 'text-leu-red'
    if (cor.tipo === 'cor') return undefined
    return 'text-leu-red-on-dark'
}

function Itens({ itens, evento, aoVivo }: { itens: ItemMenu[]; evento?: boolean; aoVivo?: CorDoMenu }) {
    return (
        <ul className="m-0 flex list-none gap-0.5 p-0">
            {itens.map((i) => (
                <li key={i.para}>
                    <NavLink
                        to={i.para}
                        end={i.para === '/'}
                        data-aba
                        onClick={voltarAoInicio}
                        className={({ isActive }) => cx(aba, evento && 'opacity-90', isActive && 'opacity-100')}
                    >
                        {i.rotulo}
                    </NavLink>
                </li>
            ))}
            {aoVivo && (
                <li>
                    <NavLink to={itemAoVivo.para} data-aba onClick={voltarAoInicio} className={cx(aba, vermelhoAoVivo(aoVivo))}>
                        <AoVivo rotulo={itemAoVivo.rotulo} />
                    </NavLink>
                </li>
            )}
        </ul>
    )
}

interface Pilula { x: number; w: number; pronta: boolean }

/** How long the pill stays on the last tab after the pointer leaves, before springing back to the current page. */
const ATRASO_VOLTA_MS = 420

/**
 * Tabs with one pill that slides between them: it follows the pointer or the keyboard focus, stays
 * on the last tab for a moment ("sticky") and then springs back to the current page. A mark under the
 * current page's tab never leaves it: red, or in the colour of the text over red and over the colour of
 * an atlética. The overshoot easing is the elastic feel.
 */
function Abas({ cor }: { cor: CorDoMenu }) {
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
            className="relative flex items-center gap-2"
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
                    cor.tipo === 'branco' ? 'bg-leu-gray-100' : cor.claro ? 'bg-leu-paper/20' : 'bg-leu-black/12',
                    cor.tipo === 'foto' && 'backdrop-blur-sm',
                    visivel ? 'opacity-100' : 'opacity-0',
                )}
                style={{ transform: `translate(${pilula.x}px, -50%)`, width: pilula.w }}
            />
            <span
                aria-hidden="true"
                className={cx(
                    'pointer-events-none absolute bottom-1 left-0 z-0 h-0.5 rounded-full',
                    cor.tipo === 'cor' ? 'bg-current' : 'bg-leu-red-vivo',
                    marca.pronta && 'transition-[transform,width,opacity] duration-500 ease-elastico',
                    marca.w > 0 ? 'opacity-100' : 'opacity-0',
                )}
                style={{ transform: `translateX(${marca.x + marca.w / 2 - 10}px)`, width: 20 }}
            />
            <Itens itens={menuInstitucional} aoVivo={cor} />
            {menuEventos.length > 0 && (
                <>
                    <span className="mx-2 h-6 w-px bg-current opacity-25" aria-hidden="true" />
                    <Itens itens={menuEventos} evento />
                </>
            )}
        </nav>
    )
}

/** Light shade behind the menu, the same on every cover: the photo shows through it, and the letters have a soft shade of their own. */
const sombraDoMenu = 'before:bg-[linear-gradient(180deg,rgb(10_10_10/0.54)_0%,rgb(10_10_10/0.4)_55%,rgb(10_10_10/0)_100%)] [text-shadow:0_0_3px_rgb(10_10_10/0.7),0_0_7px_rgb(10_10_10/0.6),0_1px_14px_rgb(10_10_10/0.7)] [&_button_svg]:drop-shadow-[0_0_4px_rgb(10_10_10/0.9)]'

/** How far the page moves, in one direction, before the menu hides or comes back: a trembling finger does not make it blink. */
const PASSO = 8

/**
 * Header: logo, tabs and account, the only button in it.
 *
 * At the top of a page with a cover it is transparent over the photo. From there on it goes away while the page goes down
 * and comes back as soon as it goes up a little, solid, in the colour of the block right under it (corDoMenu.ts), so the
 * two read as one. It never hides with the keyboard focus or an open panel in it, nor while the site itself scrolls.
 */
export default function Header() {
    const idMenu = useId()
    const { pathname } = useLocation()
    // Remember on which page the menu was opened: navigating closes it.
    const [menuAbertoEm, setMenuAbertoEm] = useState<string | null>(null)
    const menuAberto = menuAbertoEm === pathname
    const comCapa = temCapa(pathname)
    // The same width as leu-lg. Below it the tabs are in the phone menu, and there is nothing here to draw or measure.
    const comAbas = useMediaQuery('(min-width: 75rem)')
    const [cor, setCor] = useState<CorDoMenu>(() => corDoMenu(0, comCapa))
    const [oculto, setOculto] = useState(false)
    const headerRef = useRef<HTMLElement>(null)

    useEffect(() => {
        let referencia = window.scrollY
        const pintar = () => {
            const nova = corDoMenu(headerRef.current?.offsetHeight ?? 0, comCapa)
            setCor((atual) => (atual.fundo === nova.fundo && atual.tipo === nova.tipo ? atual : nova))
        }
        const aoRolar = () => {
            const header = headerRef.current
            if (!header) return
            // Phones stretch the page past its ends: there is no going up in that.
            const y = Math.min(Math.max(window.scrollY, 0), document.documentElement.scrollHeight - window.innerHeight)
            const emUso = menuSeguro() || header.querySelector(':focus-visible, [aria-expanded="true"]') !== null
            if (emUso || y <= header.offsetHeight) {
                referencia = y
                setOculto(false)
            } else if (Math.abs(y - referencia) >= PASSO) {
                setOculto(y > referencia)
                referencia = y
            }
            pintar()
        }
        pintar()
        // The cover arrives with the data and changes size with the screen, without any scroll.
        const observador = new ResizeObserver(pintar)
        observador.observe(document.body)
        window.addEventListener('scroll', aoRolar, { passive: true })
        return () => {
            observador.disconnect()
            window.removeEventListener('scroll', aoRolar)
        }
    }, [pathname, comCapa])

    // What is fixed under the menu goes up with it (--menu-topo, styles/tokens.css).
    useEffect(() => {
        document.documentElement.toggleAttribute('data-menu-oculto', oculto)
        return () => document.documentElement.removeAttribute('data-menu-oculto')
    }, [oculto])

    const { tipo, claro } = cor

    return (
        <header
            ref={headerRef}
            onFocus={() => setOculto(false)}
            className={cx(
                'sticky top-0 z-50 border-b transition-[translate,background-color,border-color,color] duration-300 ease-leu',
                oculto && '-translate-y-full',
                claro && 'on-dark',
                // The cover starts at the very top: the header, with its 1px line, takes no space of its own there.
                comCapa && '-mb-[calc(var(--header-h)+1px)]',
                tipo === 'branco' ? 'border-leu-gray-200' : 'border-transparent',
                tipo === 'foto' && 'before:pointer-events-none before:absolute before:inset-x-0 before:top-0 before:-z-10 before:h-[calc(100%+24px)]',
                // The contact page is all black, and the shade would fall on its title.
                tipo === 'foto' && pathname !== '/contato' && sombraDoMenu,
            )}
            style={{ backgroundColor: cor.fundo, color: cor.texto }}
        >
            <div className={'container-site flex h-(--header-h) items-center justify-between gap-6'}>
                <Logo claro={claro} />

                {comAbas && <Abas cor={cor} />}

                <div className="hidden items-center gap-2 leu-lg:flex">
                    {/* Red stands out on white, on black and on the photos. Over any other colour the button is the text colour, with the letters cut out in the colour of the block. */}
                    <MenuConta cores={tipo === 'cor' ? { backgroundColor: cor.texto, color: cor.fundo } : { backgroundColor: 'var(--color-leu-red)', color: 'var(--color-leu-paper)' }} />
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
