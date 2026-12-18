import { usuariosMock, type UsuarioMockChave } from '../../mocks/usuarios'
import type { Usuario } from '../../types/site'
import { buscar, ErroServico, usandoMock } from './fonte'
import { getToken } from '../auth'

/**
 * The logged-in user, or null for a visitor.
 * Mock: VITE_MOCK_USER = visitante (default) | socio | diretor | gestor.
 * API: GET /auth/me with the stored token (endpoint still to be created in the backend).
 */
export async function obterUsuarioAtual(): Promise<Usuario | null> {
    if (usandoMock) {
        const chave = (import.meta.env.VITE_MOCK_USER ?? 'visitante') as UsuarioMockChave | 'visitante'
        if (chave === 'visitante' || !(chave in usuariosMock)) return null
        return buscar('/auth/me', () => usuariosMock[chave] as Usuario)
    }
    if (!getToken()) return null
    try {
        return await buscar<Usuario>('/auth/me', () => undefined)
    } catch (erro) {
        if (erro instanceof ErroServico && erro.status === 401) return null
        throw erro
    }
}
