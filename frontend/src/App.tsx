import { Navigate, Route, Routes, useLocation } from 'react-router-dom'
import RotaProtegida from './auth/RotaProtegida'
import { rotasConta } from './config/navegacao'
import AppLayout from './layouts/AppLayout'
import LegacyLayout from './layouts/LegacyLayout'
import SiteLayout from './layouts/SiteLayout'
import AdminPage from './pages/AdminPage'
import BracketsPage from './pages/BracketsPage'
import EventsPage from './pages/EventsPage'
import HomePage from './pages/HomePage'
import SchedulePage from './pages/SchedulePage'
import StandingsPage from './pages/StandingsPage'
import AtleticasPage from './pages/site/atleticas/AtleticasPage'
import PaginaConta from './pages/site/conta/PaginaConta'
import EntidadePage from './pages/site/entidade/EntidadePage'
import EntidadesPage from './pages/site/entidade/EntidadesPage'
import GestaoEntidadePage from './pages/site/gestao/GestaoEntidadePage'
import GestaoPage from './pages/site/gestao/GestaoPage'
import LeuPage from './pages/site/leu/LeuPage'
import EventoPage from './pages/site/eventos/EventoPage'
import EventosPage from './pages/site/eventos/EventosPage'
import {
    MinhaAreaPage,
    NaoEncontradaPage,
} from './pages/site/paginas'
import ParceirosPage from './pages/site/parceiros/ParceirosPage'
import ContatoPage from './pages/site/contato/ContatoPage'
import ContatosAdminPage from './pages/site/contato/ContatosAdminPage'
import PrivacidadePage from './pages/site/contato/PrivacidadePage'
import SocialPage from './pages/site/social/SocialPage'
import TimesPage from './pages/site/times/TimesPage'

/** Old addresses of the account pages; keeps `?redirect=`. */
function RedirecionaConta({ para }: { para: string }) {
    const { search } = useLocation()
    return <Navigate to={{ pathname: para, search }} replace />
}

export default function App() {
    return (
        <Routes>
            {/* Institutional site */}
            <Route element={<SiteLayout />}>
                <Route path="/" element={<LeuPage />} />
                <Route path="/atleticas/:sigla?" element={<AtleticasPage />} />
                <Route path="/times/:id?" element={<TimesPage />} />
                <Route path="/parceiros" element={<ParceirosPage />} />
                <Route path="/social" element={<SocialPage />} />
                <Route path="/contato" element={<ContatoPage />} />
                <Route path="/privacidade" element={<PrivacidadePage />} />

                <Route path="/eventos" element={<EventosPage />} />
                <Route path="/eventos/:slug" element={<EventoPage />} />
                <Route path="/jubileu" element={<Navigate to="/eventos/jubileu" replace />} />
                <Route path="/copas" element={<Navigate to="/eventos" replace />} />
                <Route path="/tusca" element={<Navigate to="/eventos/tusca" replace />} />

                <Route path="/entrar" element={<PaginaConta key="entrar" modo="entrar" />} />
                <Route path="/criar-conta" element={<PaginaConta key="criar" modo="criar" />} />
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
    )
}
