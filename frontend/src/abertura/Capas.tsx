import { Route, Routes, useParams } from 'react-router-dom'
import { useAsync } from '../hooks/useAsync'
import HeroAtleticas from '../pages/site/atleticas/HeroAtleticas'
import EventoPage from '../pages/site/eventos/EventoPage'
import HeroEventos from '../pages/site/eventos/HeroEventos'
import HeroLeu from '../pages/site/leu/HeroLeu'
import HeroParceiros from '../pages/site/parceiros/HeroParceiros'
import HeroSocial from '../pages/site/social/HeroSocial'
import HeroTimes from '../pages/site/times/HeroTimes'
import PaginaTime from '../pages/site/times/PaginaTime'
import { listarParceiros, listarTimes } from '../services/leu'

function CapaDeParcerias() {
    return <HeroParceiros parceiros={useAsync(listarParceiros, [])} />
}

function CapaDeTime() {
    const { id } = useParams()
    const times = useAsync(listarTimes, []).dados
    const time = times?.find((t) => t.id === id)
    return time && <PaginaTime time={time} todos={times!} />
}

/** Only for the build (paginas.tsx): the cover of each page, or the page that begins with it. A page missing here opens on black. */
export default function Capas() {
    return (
        <Routes>
            <Route path="/" element={<HeroLeu />} />
            <Route path="/atleticas" element={<HeroAtleticas />} />
            <Route path="/times" element={<HeroTimes />} />
            <Route path="/times/:id" element={<CapaDeTime />} />
            <Route path="/campeonatos" element={<HeroEventos />} />
            <Route path="/campeonatos/:slug" element={<EventoPage />} />
            <Route path="/social" element={<HeroSocial />} />
            <Route path="/parcerias" element={<CapaDeParcerias />} />
            <Route path="*" element={<section className="min-h-svh bg-leu-black" />} />
        </Routes>
    )
}
