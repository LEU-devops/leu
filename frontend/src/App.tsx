import { lazy, Suspense } from 'react'
import { Navigate, Route, Routes, useLocation, useParams } from 'react-router-dom'
import RotaProtegida from './auth/RotaProtegida'
import AvisoCookies from './components/site/AvisoCookies'
import { rotasConta, rotasCopa, rotasMarketing } from './config/navegacao'
import SiteLayout from './layouts/SiteLayout'
import LeuPage from './pages/site/leu/LeuPage'

// Everything but the layout and the home loads when its route is opened, so the first visit downloads
// only what the home needs (the Copas and the management pages were all in one 600 KB file).
const CopaLayout = lazy(() => import('./layouts/CopaLayout'))
const BracketsPage = lazy(() => import('./pages/site/copas/BracketsPage'))
const ChampionsPage = lazy(() => import('./pages/site/copas/ChampionsPage'))
const EditionSetupPage = lazy(() => import('./pages/site/copas/edition-setup/EditionSetupPage'))
const EventsPage = lazy(() => import('./pages/site/copas/EventsPage'))
const ManagePage = lazy(() => import('./pages/site/copas/ManagePage'))
const OrganizationCopasPage = lazy(() => import('./pages/site/copas/OrganizationCopasPage'))
const SchedulePage = lazy(() => import('./pages/site/copas/SchedulePage'))
const StandingsPage = lazy(() => import('./pages/site/copas/StandingsPage'))
const MarketingLayout = lazy(() => import('./layouts/MarketingLayout'))
const MarketingChaveamentoPage = lazy(() => import('./pages/site/copas/marketing/ChaveamentoPage'))
const MarketingTabelaPage = lazy(() => import('./pages/site/copas/marketing/TabelaPage'))
const MarketingEntrevistaPage = lazy(() => import('./pages/site/copas/marketing/EntrevistaPage'))
const AtleticasPage = lazy(() => import('./pages/site/atleticas/AtleticasPage'))
const PaginaConta = lazy(() => import('./pages/site/conta/PaginaConta'))
const EsqueciSenhaPage = lazy(() => import('./pages/site/conta/EsqueciSenhaPage'))
const NovaSenhaPage = lazy(() => import('./pages/site/conta/NovaSenhaPage'))
const EntidadePage = lazy(() => import('./pages/site/entidade/EntidadePage'))
const EntidadesPage = lazy(() => import('./pages/site/entidade/EntidadesPage'))
const GestaoEntidadePage = lazy(() => import('./pages/site/gestao/GestaoEntidadePage'))
const GestaoPage = lazy(() => import('./pages/site/gestao/GestaoPage'))
const EventoPage = lazy(() => import('./pages/site/eventos/EventoPage'))
const EventosPage = lazy(() => import('./pages/site/eventos/EventosPage'))
const MinhaAreaPage = lazy(() => import('./pages/site/conta/MinhaAreaPage'))
const NaoEncontradaPage = lazy(() => import('./pages/site/erro/NaoEncontradaPage'))
const ChampionsLeuguePage = lazy(() => import('./pages/site/leu/ChampionsLeuguePage'))
const ParceirosPage = lazy(() => import('./pages/site/parceiros/ParceirosPage'))
const ContatoPage = lazy(() => import('./pages/site/contato/ContatoPage'))
const ContatosAdminPage = lazy(() => import('./pages/site/contato/ContatosAdminPage'))
const PrivacidadePage = lazy(() => import('./pages/site/contato/PrivacidadePage'))
const CookiesPage = lazy(() => import('./pages/site/contato/CookiesPage'))
const SocialPage = lazy(() => import('./pages/site/social/SocialPage'))
const TimesPage = lazy(() => import('./pages/site/times/TimesPage'))

/** Old addresses of the account pages; keeps `?redirect=`. */
function RedirecionaConta({ para }: { para: string }) {
    const { search } = useLocation()
    return <Navigate to={{ pathname: para, search }} replace />
}

/** Old addresses of the championship pages (/eventos/:slug). */
function RedirecionaEvento() {
    const { slug } = useParams()
    return <Navigate to={`/campeonatos/${slug}`} replace />
}

/** Old addresses of the competition app, from before it moved to /copas/live. */
const enderecosAntigosCopa: [string, string][] = [
    ['/home', rotasCopa.live],
    ['/tabela', rotasCopa.tabela],
    ['/chaveamentos', rotasCopa.chaveamentos],
    ['/atletismo', rotasCopa.provas],
    ['/natacao', rotasCopa.provas],
    [`${rotasCopa.live}/atletismo`, rotasCopa.provas],
    [`${rotasCopa.live}/natacao`, rotasCopa.provas],
    ['/pontuacao', rotasCopa.pontuacao],
    ['/campeoes', rotasCopa.campeoes],
    ['/admin', rotasCopa.gerenciar],
]

/** Keeps the rest of the path (the modality) and the query. */
function RedirecionaCopa({ para }: { para: string }) {
    const resto = useParams()['*']
    const { search } = useLocation()
    return <Navigate to={{ pathname: resto ? `${para}/${resto}` : para, search }} replace />
}

export default function App() {
    return (
        <Suspense fallback={null}>
        <Routes>
            {/* Institutional site */}
            <Route element={<SiteLayout />}>
                <Route path="/" element={<LeuPage />} />
                <Route path="/atleticas/:sigla?" element={<AtleticasPage />} />
                <Route path="/times/:id?" element={<TimesPage />} />
                <Route path="/champions-leugue" element={<ChampionsLeuguePage />} />
                <Route path="/parcerias" element={<ParceirosPage />} />
                <Route path="/social" element={<SocialPage />} />
                <Route path="/contato" element={<ContatoPage />} />
                <Route path="/privacidade" element={<PrivacidadePage />} />
                <Route path="/cookies" element={<CookiesPage />} />

                <Route path="/campeonatos" element={<EventosPage />} />
                <Route path="/campeonatos/:slug" element={<EventoPage />} />
                <Route path="/eventos" element={<Navigate to="/campeonatos" replace />} />
                <Route path="/eventos/:slug" element={<RedirecionaEvento />} />
                <Route path="/jubileu" element={<Navigate to="/campeonatos/jubileu" replace />} />
                <Route path="/copas" element={<Navigate to="/campeonatos" replace />} />
                <Route path="/parceiros" element={<Navigate to="/parcerias" replace />} />
                <Route path="/tusca" element={<Navigate to="/campeonatos/tusca" replace />} />

                {/* Copas ao vivo: tabela, chaveamentos, provas, pontuação and their management */}
                <Route path={rotasCopa.live} element={<CopaLayout />}>
                    <Route index element={<Navigate to={rotasCopa.tabela} replace />} />
                    <Route path="tabela" element={<SchedulePage />} />
                    <Route path="chaveamentos/:code?" element={<BracketsPage />} />
                    <Route path="provas/:code?" element={<EventsPage />} />
                    <Route path="pontuacao" element={<StandingsPage />} />
                    <Route path="campeoes" element={<ChampionsPage />} />
                    <Route path="entidades/:id" element={<OrganizationCopasPage />} />
                    <Route path="gerenciar" element={<RotaProtegida exige="copas"><ManagePage /></RotaProtegida>} />
                    <Route path="gerenciar/edicoes/nova" element={<RotaProtegida exige="copas"><EditionSetupPage /></RotaProtegida>} />
                    <Route path="gerenciar/edicoes/:id" element={<RotaProtegida exige="copas"><EditionSetupPage /></RotaProtegida>} />
                </Route>

                {/* Marketing tools: no link points here, only the direct address */}
                <Route path={rotasMarketing.inicio} element={<MarketingLayout />}>
                    <Route index element={<Navigate to={rotasMarketing.chaveamento} replace />} />
                    <Route path="chaveamento" element={<MarketingChaveamentoPage />} />
                    <Route path="tabela" element={<MarketingTabelaPage />} />
                    <Route path="entrevista" element={<MarketingEntrevistaPage />} />
                </Route>

                <Route path="/entrar" element={<PaginaConta key="entrar" modo="entrar" />} />
                <Route path="/criar-conta" element={<PaginaConta key="criar" modo="criar" />} />
                <Route path="/esqueci-a-senha" element={<EsqueciSenhaPage />} />
                <Route path="/nova-senha" element={<NovaSenhaPage />} />
                <Route path="/minha-area" element={<RotaProtegida><MinhaAreaPage /></RotaProtegida>} />
                <Route path="/contatos-recebidos" element={<RotaProtegida><ContatosAdminPage /></RotaProtegida>} />
                <Route path="/gestao" element={<RotaProtegida exige="gestao"><GestaoPage /></RotaProtegida>} />
                <Route path="/gestao/:id" element={<RotaProtegida exige="gestao"><GestaoEntidadePage /></RotaProtegida>} />
                <Route path="/entidade" element={<RotaProtegida exige="entidade"><EntidadesPage /></RotaProtegida>} />
                <Route path="/entidade/:id" element={<RotaProtegida exige="entidade"><EntidadePage /></RotaProtegida>} />

                <Route path="*" element={<NaoEncontradaPage />} />
            </Route>

            <Route path="/login" element={<RedirecionaConta para={rotasConta.entrar} />} />
            <Route path="/register" element={<RedirecionaConta para={rotasConta.criarConta} />} />

            {enderecosAntigosCopa.map(([de, para]) => (
                <Route key={de} path={`${de}/*`} element={<RedirecionaCopa para={para} />} />
            ))}
        </Routes>
        <AvisoCookies />
        </Suspense>
    )
}
