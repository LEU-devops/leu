import type { Usuario } from '../types/site'

/** Mock users, picked in development with VITE_MOCK_USER (see .env.example). */
export const usuariosMock = {
    socio: { id: 'u-socio', apelido: '[Apelido]', curso: '[Curso]', perfis: ['socio'], socioClubLeu: true },
    diretor: { id: 'u-diretor', apelido: 'Diretor FEEC', curso: 'Engenharia Elétrica', perfis: ['socio', 'diretor_atletica'], atleticaSigla: 'FEEC' },
    gestor: { id: 'u-gestor', apelido: 'Diretoria LEU', curso: '[Curso]', perfis: ['socio', 'diretoria_leu'] },
} satisfies Record<string, Usuario>

export type UsuarioMockChave = keyof typeof usuariosMock
