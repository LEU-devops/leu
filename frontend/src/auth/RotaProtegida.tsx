import type { ReactNode } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { Carregando } from '../components/ui/EstadoAsync'
import type { EstadoSessao } from './permissoes'
import { useAuth } from './useAuth'

interface Props {
    children: ReactNode
    /** "logado" lets any logged-in user in; "gestor" requires management access; "gestao" requires editing the gestão of some entity; "entidade", editing some entity itself. */
    exige?: Exclude<EstadoSessao, 'visitante'> | 'gestao' | 'entidade'
}

/** Sends visitors to /entrar, remembering where they were going. */
export default function RotaProtegida({ children, exige = 'logado' }: Props) {
    const { usuario, estado, carregando } = useAuth()
    const location = useLocation()

    if (carregando) return <Carregando rotulo="Verificando sua sessão" />

    if (estado === 'visitante') {
        return <Navigate to="/entrar" replace state={{ de: location.pathname + location.search }} />
    }
    // Logged in but without management access: their own area, not the login page.
    if (exige === 'gestor' && estado !== 'gestor') return <Navigate to="/minha-area" replace />
    if (exige === 'gestao' && !usuario?.gerenciaGestao) return <Navigate to="/minha-area" replace />
    if (exige === 'entidade' && !usuario?.gerenciaEntidade) return <Navigate to="/minha-area" replace />
    return <>{children}</>
}
