import { diretoriasMock } from '../../mocks/diretorias'
import type { Diretoria } from '../../types/site'
import { buscar, urlArquivo } from './fonte'

/** Boards of one entity ("LEU" or an atlética's sigla), current gestão, in display order. Members carry only nickname, course and photo. */
export async function listarDiretorias(entidade: string): Promise<Diretoria[]> {
    const alvo = entidade.toUpperCase()
    const diretorias = await buscar(`/diretorias?entidade=${encodeURIComponent(alvo)}`, () =>
        diretoriasMock.filter((d) => d.entidade === alvo).sort((a, b) => a.ordem - b.ordem),
    )
    return diretorias.map((d) => ({
        ...d,
        membros: d.membros.map((m) => ({ ...m, foto: m.foto ? { ...m.foto, url: urlArquivo(m.foto.url) } : null })),
    }))
}
