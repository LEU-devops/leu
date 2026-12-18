import { Route, Routes } from 'react-router-dom'
import RotaProtegida from './auth/RotaProtegida'
import AppLayout from './layouts/AppLayout'
import LegacyLayout from './layouts/LegacyLayout'
import SiteLayout from './layouts/SiteLayout'
import AdminPage from './pages/AdminPage'
import BracketsPage from './pages/BracketsPage'
import EventsPage from './pages/EventsPage'
import HomePage from './pages/HomePage'
import LoginPage from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'
import SchedulePage from './pages/SchedulePage'
import StandingsPage from './pages/StandingsPage'
import AtleticasPage from './pages/site/atleticas/AtleticasPage'
import LeuPage from './pages/site/leu/LeuPage'
import {
    CarteirinhaPage,
    CriarContaPage,
    EntrarPage,
    EventoPage,
    GestaoPage,
    MinhaAreaPage,
    NaoEncontradaPage,
} from './pages/site/paginas'
import ParceirosPage from './pages/site/parceiros/ParceirosPage'
import SocialPage from './pages/site/social/SocialPage'
import TimesPage from './pages/site/times/TimesPage'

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

                <Route path="/jubileu" element={<EventoPage key="jubileu" slug="jubileu" />} />
                <Route path="/copas" element={<EventoPage key="copas" slug="copas" />} />
                <Route path="/tusca" element={<EventoPage key="tusca" slug="tusca" />} />

                <Route path="/entrar" element={<EntrarPage />} />
                <Route path="/criar-conta" element={<CriarContaPage />} />
                <Route path="/minha-area" element={<RotaProtegida><MinhaAreaPage /></RotaProtegida>} />
                <Route path="/minha-area/carteirinha" element={<RotaProtegida><CarteirinhaPage /></RotaProtegida>} />
                <Route path="/gestao/*" element={<RotaProtegida exige="gestor"><GestaoPage /></RotaProtegida>} />

                <Route path="*" element={<NaoEncontradaPage />} />
            </Route>

            {/* Competition app (unchanged pages, dark shell) */}
            <Route element={<LegacyLayout />}>
                <Route path="/login" element={<LoginPage />} />
                <Route path="/register" element={<RegisterPage />} />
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
