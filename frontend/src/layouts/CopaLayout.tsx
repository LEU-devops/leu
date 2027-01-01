import { IconArrowLeft } from '@tabler/icons-react'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import { useGerenciaCopas } from '../auth/useAuth'
import AvisosSalvamento from '../components/copas/AvisosSalvamento'
import EditionProvider from '../components/EditionProvider'
import EditionSelect from '../components/EditionSelect'
import { Badge } from '../components/ui'
import { menuCopa, rotasCopa } from '../config/navegacao'
import { textos } from '../content/textos'
import { editionLabel, useEdition } from '../contexts/edition'
import { useItemAtivoVisivel } from '../hooks/useItemAtivoVisivel'
import { usePageMeta } from '../hooks/usePageMeta'
import { cx } from '../lib/cx'

const t = textos.paginas.copaAoVivo

function Cabecalho() {
    const { pathname } = useLocation()
    const { edition } = useEdition()
    const gerencia = useGerenciaCopas()
    const abas = gerencia ? [...menuCopa, { rotulo: 'Gerenciar', para: rotasCopa.gerenciar }] : menuCopa
    const atual = abas.find((aba) => pathname.startsWith(aba.para))
    usePageMeta(atual ? `${atual.rotulo} · ${t.titulo}` : t.titulo, t.descricao)

    // On phones the tabs scroll sideways: keep the current one in view.
    const navRef = useItemAtivoVisivel<HTMLElement>(`${atual?.para}|${gerencia}`)

    // These pages span every edition, or name their own (Gerenciar is the current one): picking one would do nothing there.
    const porEdicao = ![rotasCopa.campeoes, rotasCopa.gerenciar].some((rota) => pathname.startsWith(rota))

    return (
        // The black top is the page's cover (data-capa): the site header floats over it, as on the championship pages.
        <section data-capa className="on-dark bg-leu-black text-leu-paper" aria-label="Copa">
            <div className="container-site pt-[calc(var(--header-h)+16px)] leu-md:pt-[calc(var(--header-h)+24px)]">
                <Link to="/campeonatos" className="inline-flex min-h-(--tap-min) items-center gap-2 font-semibold text-leu-paper hover:underline hover:underline-offset-4">
                    <IconArrowLeft size={20} stroke={1.5} aria-hidden="true" /> Voltar para os campeonatos
                </Link>
                <div className="mt-2 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                    <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                            <h1 className="text-[26px] leu-md:text-[34px]">{porEdicao && edition ? editionLabel(edition) : t.titulo}</h1>
                            {porEdicao && edition && (edition.finished
                                ? <Badge tom="neutro">Encerrada</Badge>
                                : <Badge tom="solido">Em andamento</Badge>)}
                        </div>
                    </div>
                    {porEdicao && <EditionSelect className="w-full shrink-0 sm:w-64" />}
                </div>

                <nav ref={navRef} aria-label="Seções da Copa" className="-mx-(--gutter) mt-3 overflow-x-auto px-(--gutter) [scrollbar-width:none]">
                    <ul className="m-0 flex list-none gap-6 p-0">
                        {abas.map((aba) => (
                            <li key={aba.para} className="shrink-0">
                                <NavLink
                                    to={aba.para}
                                    className={({ isActive }) => cx(
                                        'inline-flex min-h-10 items-center border-b-3 border-transparent text-[15px] font-semibold whitespace-nowrap text-leu-gray-400 transition-colors duration-160 ease-leu hover:text-leu-paper',
                                        isActive && 'border-leu-red text-leu-paper',
                                    )}
                                >
                                    {aba.rotulo}
                                </NavLink>
                            </li>
                        ))}
                    </ul>
                </nav>
            </div>
        </section>
    )
}

/** Shell of /copas/live, inside the site layout: edition picker and tabs, with the selected page below. */
export default function CopaLayout() {
    return (
        <EditionProvider>
            <Cabecalho />
            <div className="container-site min-h-[60vh] py-5 leu-md:py-7">
                <Outlet />
            </div>
            <AvisosSalvamento />
        </EditionProvider>
    )
}
