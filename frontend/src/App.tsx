import { lazy, Suspense } from 'react'
import { Navigate, Route, Routes, useLocation, useParams } from 'react-router-dom'
import RotaProtegida from './auth/RotaProtegida'
import AvisoCookies from './components/site/AvisoCookies'
import { rotasConta } from './config/navegacao'
import SiteLayout from './layouts/SiteLayout'
import LeuPage from './pages/site/leu/LeuPage'

// Everything but the layout and the home loads when its route is opened, so the first visit downloads
// only what the home needs (the competition app and the management pages were all in one 600 KB file).
const LegacyLayout = lazy(() => import('./layouts/LegacyLayout'))
const AppLayout = lazy(() => import('./layouts/AppLayout'))
const AdminPage = lazy(() => import('./pages/AdminPage'))
const BracketsPage = lazy(() => import('./pages/BracketsPage'))
const EventsPage = lazy(() => import('./pages/EventsPage'))
const HomePage = lazy(() => import('./pages/HomePage'))
const SchedulePage = lazy(() => import('./pages/SchedulePage'))
const StandingsPage = lazy(() => import('./pages/StandingsPage'))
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
const FutebolDeBotoesPage = lazy(() => import('./pages/site/leu/FutebolDeBotoesPage'))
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

export default function App() {
    return (
        <Suspense fallback={null}>
        <Routes>
            {/* Institutional site */}
            <Route element={<SiteLayout />}>
                <Route path="/" element={<LeuPage />} />
                <Route path="/atleticas/:sigla?" element={<AtleticasPage />} />
                <Route path="/times/:id?" element={<TimesPage />} />
                <Route path="/futebol-de-botoes" element={<FutebolDeBotoesPage />} />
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

            {/* Competition app (unchanged pages, dark shell) */}
            <Route element={<LegacyLayout />}>
                <Route element={<AppLayout />}>
                    <Route path="/home" element={<HomePage />} />
                    <Route path="/chaveamentos/:code?" element={<BracketsPage />} />
                    <Route path="/tabela" element={<SchedulePage />} />
                    <Route path="/pontuacao" element={<StandingsPage />} />
                    <Route path="/atletismo/:code?" element={<EventsPage type="atletismo" />} />
                    <Route path="/natacao/:code?" element={<EventsPage type="natacao" />} />
                    <Route path="/admin" element={<AdminPage />} />
                </Route>
            </Route>
        </Routes>
        <AvisoCookies />
        </Suspense>
    )
}
