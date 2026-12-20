import { useContext } from 'react'
import { AuthContext } from './AuthContext'

export function useAuth() {
    const valor = useContext(AuthContext)
    if (!valor) throw new Error('useAuth precisa estar dentro de <AuthProvider>.')
    return valor
}

/**
 * Whether to offer the Copa editing controls. Only the LEU board sees them; the API has the last word
 * (presidency and sports directors).
 */
export function useGerenciaCopas(): boolean {
    return useAuth().podeEditar({ tipo: 'liga' })
}
