import { Navigate, Route, Routes, useLocation, useParams } from 'react-router-dom'
import AppLayout from './layouts/AppLayout'
import CopaLayout from './layouts/CopaLayout'
import HomePage from './pages/HomePage'
import CalendarPage from './pages/calendario/CalendarPage'
import ManageProductsPage from './pages/produtos/ManageProductsPage'
import ProductFormPage from './pages/produtos/ProductFormPage'
import ProductPage from './pages/produtos/ProductPage'
import ProductsPage from './pages/produtos/ProductsPage'
import LoginPage from './pages/auth/LoginPage'
import RegisterPage from './pages/auth/RegisterPage'
import BracketsPage from './pages/copa/BracketsPage'
import ChampionsPage from './pages/copa/ChampionsPage'
import EventsPage from './pages/copa/EventsPage'
import ManagePage from './pages/copa/ManagePage'
import SchedulePage from './pages/copa/SchedulePage'
import StandingsPage from './pages/copa/StandingsPage'
import OrganizationCopasPage from './pages/entidades/OrganizationCopasPage'
import OrganizationDetailPage from './pages/entidades/OrganizationDetailPage'
import OrganizationIdentityPage from './pages/entidades/OrganizationIdentityPage'
import OrganizationMembersPage from './pages/entidades/OrganizationMembersPage'
import OrganizationSportsPage from './pages/entidades/OrganizationSportsPage'
import OrganizationsPage from './pages/entidades/OrganizationsPage'
import SportsTeamPage from './pages/entidades/SportsTeamPage'
import ProfilePage from './pages/perfil/ProfilePage'
import PublicProfilePage from './pages/perfil/PublicProfilePage'

/** Redirects to `to`, keeping the rest of the path (for `/*` routes) and the query, e.g. `?edicao=`. */
function LegacyRedirect({ to }: { to: string }) {
    const rest = useParams()['*']
    const { search, hash } = useLocation()
    return <Navigate to={`${to}${rest ? `/${rest}` : ''}${search}${hash}`} replace />
}

/** Old Copa paths, from before the Copa pages were grouped under `/copa`. */
const legacyCopaPaths: [string, string][] = [
    ['/tabela', '/copa/tabela'],
    ['/chaveamentos', '/copa/chaveamentos'],
    ['/atletismo', '/copa/atletismo'],
    ['/natacao', '/copa/natacao'],
    ['/pontuacao', '/copa/max-min'],
    ['/campeoes', '/copa/campeoes'],
    ['/admin', '/copa/gerenciar'],
]

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/home" replace />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />

      <Route element={<AppLayout />}>
        <Route path="/home" element={<HomePage />} />
        <Route path="/calendario" element={<CalendarPage />} />
        <Route path="/produtos" element={<ProductsPage />} />
        <Route path="/produtos/gerenciar" element={<ManageProductsPage />} />
        <Route path="/produtos/novo" element={<ProductFormPage />} />
        <Route path="/produtos/:id" element={<ProductPage />} />
        <Route path="/produtos/:id/editar" element={<ProductFormPage />} />

        <Route path="/copa" element={<CopaLayout />}>
          <Route index element={<LegacyRedirect to="/copa/tabela" />} />
          <Route path="tabela" element={<SchedulePage />} />
          <Route path="chaveamentos/:code?" element={<BracketsPage />} />
          <Route path="atletismo/:code?" element={<EventsPage type="atletismo" />} />
          <Route path="natacao/:code?" element={<EventsPage type="natacao" />} />
          <Route path="max-min" element={<StandingsPage />} />
          <Route path="campeoes" element={<ChampionsPage />} />
          <Route path="gerenciar" element={<ManagePage />} />
        </Route>

        <Route path="/entidades" element={<OrganizationsPage />} />
        <Route path="/entidades/:id" element={<OrganizationDetailPage />} />
        <Route path="/entidades/:id/membros" element={<OrganizationMembersPage />} />
        <Route path="/entidades/:id/identidade" element={<OrganizationIdentityPage />} />
        <Route path="/entidades/:id/esportes" element={<OrganizationSportsPage />} />
        <Route path="/entidades/:id/copas" element={<OrganizationCopasPage />} />
        <Route path="/times/:id" element={<SportsTeamPage />} />
        <Route path="/pessoas/:email" element={<PublicProfilePage />} />
        <Route path="/perfil" element={<ProfilePage />} />

        {legacyCopaPaths.map(([from, to]) => (
          <Route key={from} path={`${from}/*`} element={<LegacyRedirect to={to} />} />
        ))}
      </Route>
    </Routes>
  )
}
