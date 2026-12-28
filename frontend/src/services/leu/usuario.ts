import { usuariosMock, type UsuarioMockChave } from '../../mocks/usuarios'
import type { Usuario } from '../../types/site'
import { clearToken, getToken, type UserProfile } from '../auth'
import { buscar, ErroServico, getJson, usandoMock } from './fonte'

function paraUsuario(perfil: UserProfile): Usuario {
    const atleticaSigla = perfil.board_of[0]
    return {
        id: perfil.public_id,
        apelido: perfil.nickname,
        curso: perfil.course ?? undefined,
        perfis: ['socio', ...(atleticaSigla ? (['diretor_atletica'] as const) : []), ...(perfil.leu_board ? (['diretoria_leu'] as const) : [])],
        atleticaSigla,
        gerenciaGestao: perfil.manages_members,
        gerenciaEntidade: perfil.manages_identity,
    }
}

/**
 * The logged-in user, or null for a visitor.
 * Mock: VITE_MOCK_USER = visitante (default) | socio | diretor | gestor.
 * API: GET /auth/me with the stored token. Not cached: the answer depends on who is logged in.
 */
export async function obterUsuarioAtual(): Promise<Usuario | null> {
    if (usandoMock('/auth/me')) {
        const chave = (import.meta.env.VITE_MOCK_USER ?? 'visitante') as UsuarioMockChave | 'visitante'
        if (chave === 'visitante' || !(chave in usuariosMock)) return null
        return buscar('/auth/me', () => usuariosMock[chave] as Usuario)
    }
    const token = getToken()
    if (!token) return null
    try {
        return paraUsuario(await getJson<UserProfile>('/auth/me'))
    } catch (erro) {
        // Expired or refused: it must not stay in the browser (see /cookies).
        if (erro instanceof ErroServico && erro.status === 401) {
            if (getToken() === token) clearToken()
            return null
        }
        throw erro
    }
}
