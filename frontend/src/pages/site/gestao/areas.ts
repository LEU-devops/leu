import type { OrganizationHierarchy } from '../../../types/organizations'

const AREAS = ['Administrativo-Financeiro', 'Marketing', 'Produtos', 'Eventos', 'Parcerias', 'Patrimônios', 'Esportes', 'Secretaria', 'Social']

/** Areas to choose from: the standard ones plus any other already in use in the entity. "Secretaria", "Marketing" and "Esportes" are the ones that carry permissions. */
export function areasDisponiveis({ members }: OrganizationHierarchy): string[] {
    const emUso = members.flatMap((membro) => membro.director_area ?? [])
    return [...new Set([...AREAS, ...emUso])].sort((a, b) => a.localeCompare(b, 'pt-BR'))
}
