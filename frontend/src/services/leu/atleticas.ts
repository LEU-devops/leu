import { atleticasMock } from '../../mocks/atleticas'
import type { Atletica } from '../../types/site'
import { buscar } from './fonte'

export function listarAtleticas(): Promise<Atletica[]> {
    return buscar('/atleticas', () => atleticasMock)
}

export function obterAtletica(sigla: string): Promise<Atletica> {
    const alvo = sigla.toUpperCase()
    return buscar(`/atleticas/${encodeURIComponent(alvo)}`, () => atleticasMock.find((a) => a.sigla === alvo))
}
