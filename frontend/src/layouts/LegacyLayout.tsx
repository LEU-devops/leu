import { Outlet } from 'react-router-dom'

/** Dark shell of the competition app (chaveamentos, tabela, pontuação, admin). */
export default function LegacyLayout() {
    return (
        <div className="legacy-app">
            <img src="/garra.webp" alt="" className="legacy-app__watermark" />
            <div className="relative z-10">
                <Outlet />
            </div>
        </div>
    )
}
