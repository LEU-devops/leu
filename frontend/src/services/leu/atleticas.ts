import { atleticasMock } from '../../mocks/atleticas'
import type { Atletica } from '../../types/site'
import { buscar, urlArquivo } from './fonte'

/** The uploaded shield, or the default one in public/logos. */
function comEscudo(a: Atletica): Atletica {
    const escudo = a.escudo
        ? { ...a.escudo, url: urlArquivo(a.escudo.url) }
        : { url: `/logos/${a.siglaCompleta}.webp`, alt: `Escudo da atlética ${a.sigla}`, proporcao: 1 }
    return { ...a, escudo }
}

export async function listarAtleticas(): Promise<Atletica[]> {
    return (await buscar('/atleticas', () => atleticasMock)).map(comEscudo)
}

export async function obterAtletica(sigla: string): Promise<Atletica> {
    const alvo = sigla.toUpperCase()
    return comEscudo(await buscar(`/atleticas/${encodeURIComponent(alvo)}`, () => atleticasMock.find((a) => a.sigla === alvo)))
}
