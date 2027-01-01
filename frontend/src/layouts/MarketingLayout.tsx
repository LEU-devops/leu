import { NavLink, Outlet, useLocation } from 'react-router-dom'
import EditionProvider from '../components/EditionProvider'
import { menuMarketing } from '../config/navegacao'
import { textos } from '../content/textos'
import { useItemAtivoVisivel } from '../hooks/useItemAtivoVisivel'
import { usePageMeta } from '../hooks/usePageMeta'
import { cx } from '../lib/cx'

const t = textos.paginas.marketingCopas

/** Shell of /copas/marketing, inside the site layout: side menu and the selected tool. On phones the menu is a row above it. */
export default function MarketingLayout() {
    const { pathname } = useLocation()
    const atual = menuMarketing.find((item) => pathname.startsWith(item.para))
    // Only for those who have the link, so it stays out of Google.
    usePageMeta(atual ? `${atual.rotulo} · ${t.titulo}` : t.titulo, t.descricao, undefined, true)
    const navRef = useItemAtivoVisivel<HTMLElement>(pathname)

    return (
        <EditionProvider>
            <section data-capa className="on-dark bg-leu-black text-leu-paper" aria-label={t.titulo}>
                <div className="container-site pt-[calc(var(--header-h)+16px)] pb-5 leu-md:pt-[calc(var(--header-h)+24px)] leu-md:pb-7">
                    <h1 className="text-[26px] leu-md:text-[34px]">{t.titulo}</h1>
                    <p className="mt-1.5 mb-0 max-w-[68ch] text-sm text-leu-gray-400">{t.descricao}</p>
                </div>
            </section>

            <div className="container-site flex min-h-[60vh] flex-col gap-6 py-5 leu-md:flex-row leu-md:gap-10 leu-md:py-7">
                <nav
                    ref={navRef}
                    aria-label="Ferramentas de marketing"
                    className="-mx-(--gutter) shrink-0 overflow-x-auto border-b border-leu-gray-200 px-(--gutter) [scrollbar-width:none] leu-md:mx-0 leu-md:w-52 leu-md:overflow-visible leu-md:border-r leu-md:border-b-0 leu-md:px-0"
                >
                    <ul className="m-0 flex list-none gap-6 p-0 leu-md:sticky leu-md:top-[calc(var(--menu-topo)+24px)] leu-md:flex-col leu-md:gap-1">
                        {menuMarketing.map((item) => (
                            <li key={item.para} className="shrink-0">
                                <NavLink
                                    to={item.para}
                                    className={({ isActive }) => cx(
                                        'flex min-h-(--tap-min) items-center border-b-3 border-transparent text-[15px] font-semibold whitespace-nowrap text-leu-gray-700 transition-colors duration-160 ease-leu hover:text-leu-black leu-md:border-b-0 leu-md:border-l-3 leu-md:pl-4',
                                        isActive && 'border-leu-red text-leu-black',
                                    )}
                                >
                                    {item.rotulo}
                                </NavLink>
                            </li>
                        ))}
                    </ul>
                </nav>
                <div className="min-w-0 flex-1">
                    <Outlet />
                </div>
            </div>
        </EditionProvider>
    )
}
