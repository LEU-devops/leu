import { createContext, useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import { clearToken, SESSION_EVENT } from '../services/auth'
import { obterUsuarioAtual } from '../services/leu'
import type { Usuario } from '../types/site'
import { estadoSessao, podeEditar, type EstadoSessao, type Recurso } from './permissoes'

export interface ValorAuth {
    usuario: Usuario | null
    estado: EstadoSessao
    /** True until the first answer about the current user arrives. */
    carregando: boolean
    podeEditar: (recurso: Recurso) => boolean
    sair: () => void
    recarregar: () => void
}

// eslint-disable-next-line react-refresh/only-export-components
export const AuthContext = createContext<ValorAuth | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
    const [usuario, setUsuario] = useState<Usuario | null>(null)
    const [carregando, setCarregando] = useState(true)
    const [versao, setVersao] = useState(0)

    useEffect(() => {
        let ativo = true
        obterUsuarioAtual()
            .then((u) => ativo && setUsuario(u))
            .catch(() => ativo && setUsuario(null))
            .finally(() => ativo && setCarregando(false))
        return () => {
            ativo = false
        }
    }, [versao])

    // Someone logged in: load who it is before protected routes decide.
    useEffect(() => {
        const aoEntrar = () => {
            setCarregando(true)
            setVersao((v) => v + 1)
        }
        window.addEventListener(SESSION_EVENT, aoEntrar)
        return () => window.removeEventListener(SESSION_EVENT, aoEntrar)
    }, [])

    const sair = useCallback(() => {
        clearToken()
        setUsuario(null)
    }, [])

    const recarregar = useCallback(() => setVersao((v) => v + 1), [])

    const valor = useMemo<ValorAuth>(
        () => ({
            usuario,
            estado: estadoSessao(usuario),
            carregando,
            podeEditar: (recurso) => podeEditar(usuario, recurso),
            sair,
            recarregar,
        }),
        [usuario, carregando, sair, recarregar],
    )

    return <AuthContext.Provider value={valor}>{children}</AuthContext.Provider>
}
