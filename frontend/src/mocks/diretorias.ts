import type { Diretoria, GrupoDiretoria, MembroDiretoria } from '../types/site'
import { atleticasMock } from './atleticas'

const ANO = 2027

function slug(texto: string) {
    return texto.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-')
}

/** Members by nickname; course stays a placeholder until the backend has it. */
function membros(prefixo: string, apelidos: string[]): MembroDiretoria[] {
    return apelidos.map((apelido, i) => ({ id: `${prefixo}-${i + 1}`, apelido, curso: '[Curso]', foto: null }))
}

function diretorias(entidade: string, grupo: GrupoDiretoria, areas: [string, string[]][]): Diretoria[] {
    return areas.map(([nome, apelidos], ordem) => {
        const id = `${slug(entidade)}-${grupo}-${slug(nome)}`
        return { id, nome, entidade, grupo, ano: ANO, ordem, membros: membros(id, apelidos) }
    })
}

/** Placeholder nicknames for the atléticas' boards. */
const anonimos = (n: number) => Array.from({ length: n }, () => '[Apelido]')

export const diretoriasMock: Diretoria[] = [
    ...atleticasMock.flatMap((a) =>
        diretorias(a.sigla, 'diretoria', [
            ['Presidência', anonimos(2)],
            ['Esportes', anonimos(3)],
            ['Financeiro', anonimos(1)],
            ['Eventos', anonimos(2)],
            ['Marketing', anonimos(2)],
        ]),
    ),
]
