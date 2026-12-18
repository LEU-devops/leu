import { diretoriasMock } from '../../mocks/diretorias'
import type { Diretoria } from '../../types/site'
import { buscar } from './fonte'

/** Boards of one entity ("LEU" or an atlética's sigla), current gestão, in display order. Members carry only nickname and course. */
export function listarDiretorias(entidade: string): Promise<Diretoria[]> {
    const alvo = entidade.toUpperCase()
    return buscar(`/diretorias?entidade=${encodeURIComponent(alvo)}`, () =>
        diretoriasMock.filter((d) => d.entidade === alvo).sort((a, b) => a.ordem - b.ordem),
    )
}
