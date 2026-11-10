import { NavLink, Outlet, useLocation } from 'react-router-dom'
import EditionSelect from '../components/EditionSelect'
import { useEditionSearch } from '../contexts/edition'
import { getToken } from '../services/auth'

const publicTabs = [
    { to: '/copa/tabela', label: 'Tabela' },
    { to: '/copa/chaveamentos', label: 'Chaveamentos' },
    { to: '/copa/atletismo', label: 'Atletismo' },
    { to: '/copa/natacao', label: 'Natação' },
    { to: '/copa/max-min', label: 'Máx e Mín' },
    { to: '/copa/campeoes', label: 'Campeões' },
]

/** Only offered when logged in; the routes themselves require the management permission. */
const manageTabs = [{ to: '/copa/gerenciar', label: 'Gerenciar' }]

/** Pages that span every edition, so the edition picker would do nothing there. */
const ALL_EDITIONS_PATHS = ['/copa/campeoes']

/** Shell of the Copa: edition picker and sub-tabs, with the selected page below. */
export default function CopaLayout() {
    const location = useLocation()
    const editionSearch = useEditionSearch()
    const tabs = getToken() ? [...publicTabs, ...manageTabs] : publicTabs
    const showEdition = !ALL_EDITIONS_PATHS.some((path) => location.pathname.startsWith(path))

    return (
        <div className="flex min-h-0 flex-1 flex-col">
            <div className="border-b border-white/10 bg-black/50 backdrop-blur">
                <div className="flex flex-col gap-2 px-4 py-2 md:flex-row md:items-center md:gap-4 md:px-8">
                    {showEdition ? <EditionSelect className="w-full shrink-0 md:w-56" /> : null}
                    <nav className="flex min-w-0 flex-1 items-center gap-1 overflow-x-auto [scrollbar-width:none]" aria-label="Seções da Copa">
                        {tabs.map((tab) => (
                            <NavLink
                                key={tab.to}
                                to={`${tab.to}${editionSearch}`}
                                className={({ isActive }) =>
                                    `shrink-0 whitespace-nowrap rounded-xl px-3 py-1.5 text-sm transition ${
                                        isActive ? 'bg-red-950/50 text-zinc-50' : 'text-zinc-400 hover:bg-white/5 hover:text-zinc-200'
                                    }`
                                }
                            >
                                {tab.label}
                            </NavLink>
                        ))}
                    </nav>
                </div>
            </div>

            <div className="flex min-h-0 flex-1 flex-col">
                <Outlet />
            </div>
        </div>
    )
}
