import { Navigate, Route, Routes, useLocation, useParams } from 'react-router-dom'
import RotaProtegida from './auth/RotaProtegida'
import { rotasConta, rotasCopa } from './config/navegacao'
import CopaLayout from './layouts/CopaLayout'
import SiteLayout from './layouts/SiteLayout'
import AtleticasPage from './pages/site/atleticas/AtleticasPage'
import PaginaConta from './pages/site/conta/PaginaConta'
import BracketsPage from './pages/site/copas/BracketsPage'
import ChampionsPage from './pages/site/copas/ChampionsPage'
import EditionSetupPage from './pages/site/copas/edition-setup/EditionSetupPage'
import EventsPage from './pages/site/copas/EventsPage'
import ManagePage from './pages/site/copas/ManagePage'
import OrganizationCopasPage from './pages/site/copas/OrganizationCopasPage'
import SchedulePage from './pages/site/copas/SchedulePage'
import StandingsPage from './pages/site/copas/StandingsPage'
import EntidadePage from './pages/site/entidade/EntidadePage'
import EntidadesPage from './pages/site/entidade/EntidadesPage'
import GestaoEntidadePage from './pages/site/gestao/GestaoEntidadePage'
import GestaoPage from './pages/site/gestao/GestaoPage'
import LeuPage from './pages/site/leu/LeuPage'
import {
    CarteirinhaPage,
    EventoPage,
    MinhaAreaPage,
    NaoEncontradaPage,
} from './pages/site/paginas'
import ParceirosPage from './pages/site/parceiros/ParceirosPage'
import SocialPage from './pages/site/social/SocialPage'
import TimesPage from './pages/site/times/TimesPage'

/** Old addresses of the account pages; keeps `?redirect=`. */
function RedirecionaConta({ para }: { para: string }) {
    const { search } = useLocation()
    return <Navigate to={{ pathname: para, search }} replace />
}

/** Old addresses of the Copa pages, from before they moved to /copas/live. */
const enderecosAntigos: [string, string][] = [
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
                <Route path="/tusca" element={<EventoPage key="tusca" slug="tusca" />} />

                <Route path="/entrar" element={<PaginaConta key="entrar" modo="entrar" />} />
                <Route path="/criar-conta" element={<PaginaConta key="criar" modo="criar" />} />
                <Route path="/minha-area" element={<RotaProtegida><MinhaAreaPage /></RotaProtegida>} />
                <Route path="/minha-area/carteirinha" element={<RotaProtegida><CarteirinhaPage /></RotaProtegida>} />
                <Route path="/gestao" element={<RotaProtegida exige="gestao"><GestaoPage /></RotaProtegida>} />
                <Route path="/gestao/:id" element={<RotaProtegida exige="gestao"><GestaoEntidadePage /></RotaProtegida>} />
                <Route path="/entidade" element={<RotaProtegida exige="entidade"><EntidadesPage /></RotaProtegida>} />
                <Route path="/entidade/:id" element={<RotaProtegida exige="entidade"><EntidadePage /></RotaProtegida>} />

                <Route path="*" element={<NaoEncontradaPage />} />
            </Route>

            <Route path="/login" element={<RedirecionaConta para={rotasConta.entrar} />} />
            <Route path="/register" element={<RedirecionaConta para={rotasConta.criarConta} />} />

            {enderecosAntigos.map(([de, para]) => (
                <Route key={de} path={`${de}/*`} element={<RedirecionaCopa para={para} />} />
            ))}
        </Routes>
    )
}
