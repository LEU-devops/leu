import type { OrganizationRole } from '../../../types/organizations'
import { ROLE_OPTIONS } from '../../../utils/roles'
import { ehGestao, type Cargo } from './rascunho'

/**
 * What each person may change in the positions. It copies `canChangePosition` of the server
 * (backend/src/modules/organizations/permissions.ts), which is the one that decides: here it only hides what would be refused.
 */
export interface Quem {
    /** In the presidency of this entity or of the LEU. */
    presidencia: boolean
    /** The position is of the person using the page. */
    proprio: boolean
}

/** A position; with `ended_on` filled, a past one. */
type CargoNoTempo = Cargo & { ended_on?: string | null }

/** "Aluno" is an affiliation to the AAA, not a position of the gestão. */
export const CARGOS = ROLE_OPTIONS.filter(({ value }) => ehGestao({ role: value }))

const NIVEL: Record<OrganizationRole, number> = { presidente: 5, vice: 4, diretor: 3, conselheiro: 2, membro: 1, aluno: 0 }

const areaDe = (cargo: Cargo) => (cargo.role === 'diretor' ? (cargo.director_area ?? '').trim().toLowerCase() : '')
const nivelAgora = (cargo: CargoNoTempo | null) => (cargo && !cargo.ended_on ? NIVEL[cargo.role] : 0)

/** The positions that manage the others: only the presidency gives, changes and takes them. */
function ehProtegido(cargo: Cargo): boolean {
    return cargo.role === 'presidente' || cargo.role === 'vice' || areaDe(cargo) === 'secretaria'
}

/** `antes` null = joining; `depois` null = leaving. */
export function podeMudar({ presidencia, proprio }: Quem, antes: CargoNoTempo | null, depois: CargoNoTempo | null): boolean {
    const [de, para] = [nivelAgora(antes), nivelAgora(depois)]
    const mesmo = antes !== null && depois !== null && antes.role === depois.role && areaDe(antes) === areaDe(depois)
    if (proprio && (para > de || (para > 0 && para === de && !mesmo))) return false
    if (presidencia) return true
    const saindo = proprio && para < de
    return !(antes && ehProtegido(antes) && !saindo) && !(depois && ehProtegido(depois) && !(saindo && mesmo))
}

export interface Opcoes {
    cargos: typeof CARGOS
    areas: string[]
}

/** The positions and areas the person may give to who has `atual` now. */
export function opcoesPara(quem: Quem, atual: CargoNoTempo | null, areas: string[]): Opcoes {
    const areasPermitidas = areas.filter((area) => podeMudar(quem, atual, { role: 'diretor', director_area: area }))
    return {
        areas: areasPermitidas,
        cargos: CARGOS.filter(({ value }) => (value === 'diretor' ? areasPermitidas.length > 0 : podeMudar(quem, atual, { role: value, director_area: null }))),
    }
}
