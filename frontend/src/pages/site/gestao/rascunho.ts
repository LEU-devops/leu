import type { ManagedOrganization, MembersChange, OrganizationRole } from '../../../types/organizations'

export interface Cargo {
    role: OrganizationRole
    director_area: string | null
}

/** A person in the draft: the position held now and the one after saving. */
export interface Linha {
    /** `public_id` of the person. */
    id: string
    email: string
    nome: string
    foto: string | null
    /** null = joining. */
    atual: Cargo | null
    /** null = leaving. */
    novo: Cargo | null
}

export type Mudanca = 'entra' | 'troca' | 'sai'

export function rascunhoDe(membros: ManagedOrganization['members']): Linha[] {
    return membros.map(({ public_id, email, name, profile_photo_url, role, director_area }) => {
        const cargo = { role, director_area }
        return { id: public_id, email, nome: name, foto: profile_photo_url, atual: cargo, novo: cargo }
    })
}

function area(cargo: Cargo): string {
    return cargo.role === 'diretor' ? (cargo.director_area ?? '').trim() : ''
}

/** What saving does to this person, or null when nothing changes. */
export function mudancaDe({ atual, novo }: Linha): Mudanca | null {
    if (!atual) return novo ? 'entra' : null
    if (!novo) return 'sai'
    return atual.role === novo.role && area(atual).toLowerCase() === area(novo).toLowerCase() ? null : 'troca'
}

/** A director without an area cannot be saved. */
export function faltaArea({ novo }: Linha): boolean {
    return novo?.role === 'diretor' && area(novo) === ''
}

/** Students are affiliated to the AAA, but are not part of its gestão. */
export function ehGestao(cargo: Pick<Cargo, 'role'>): boolean {
    return cargo.role !== 'aluno'
}

/** Joins the gestão: from outside, or a student of the AAA getting a position. */
export function entraNaGestao({ atual, novo }: Linha): boolean {
    return novo !== null && ehGestao(novo) && (!atual || !ehGestao(atual))
}

/** Start of a handover: everyone in the gestão leaves, except who is later marked to stay. */
export function encerrarGestao(linhas: Linha[]): Linha[] {
    return linhas.map((linha) => (linha.atual && ehGestao(linha.atual) ? { ...linha, novo: null } : linha))
}

/** The API changes a position by removing and adding the same person in one call. */
export function paraEnvio(linhas: Linha[]): MembersChange {
    const mudadas = linhas.filter((linha) => mudancaDe(linha) !== null)
    return {
        remove: mudadas.filter((linha) => linha.atual).map((linha) => linha.email),
        add: mudadas.flatMap(({ email, novo }) => (novo ? [{ email, role: novo.role, director_area: novo.role === 'diretor' ? area(novo) : null }] : [])),
    }
}
