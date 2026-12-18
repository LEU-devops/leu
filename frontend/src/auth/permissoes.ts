import type { Usuario } from '../types/site'

/** Session state shown in the header: visitor, logged in, or logged in with management access. */
export type EstadoSessao = 'visitante' | 'logado' | 'gestor'

/** Something that can be edited, and who owns it. */
export type Recurso =
    | { tipo: 'liga' } // timeline, LEU boards, partners, social actions, documents, events
    | { tipo: 'atletica'; sigla: string } // an atlética's card, board and teams
    | { tipo: 'perfil'; usuarioId: string } // a person's own data

export function temAcessoGestao(usuario: Usuario | null): boolean {
    return !!usuario && (usuario.perfis.includes('diretoria_leu') || usuario.perfis.includes('diretor_atletica'))
}

export function estadoSessao(usuario: Usuario | null): EstadoSessao {
    if (!usuario) return 'visitante'
    return temAcessoGestao(usuario) ? 'gestor' : 'logado'
}

/** Each profile edits only what is its own. */
export function podeEditar(usuario: Usuario | null, recurso: Recurso): boolean {
    if (!usuario) return false
    switch (recurso.tipo) {
        case 'liga':
            return usuario.perfis.includes('diretoria_leu')
        case 'atletica':
            return usuario.perfis.includes('diretor_atletica') && usuario.atleticaSigla?.toUpperCase() === recurso.sigla.toUpperCase()
        case 'perfil':
            return usuario.id === recurso.usuarioId
    }
}

/** Initials for the avatar, from the nickname (brackets ignored). */
export function iniciais(apelido: string): string {
    const partes = apelido.replace(/[[\]]/g, '').trim().split(/\s+/).filter(Boolean)
    if (partes.length === 0) return '?'
    const letras = partes.length === 1 ? partes[0].slice(0, 2) : partes[0][0] + partes[partes.length - 1][0]
    return letras.toUpperCase()
}
