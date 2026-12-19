import { timesMock } from '../../mocks/times'
import type { Time } from '../../types/site'
import { buscar } from './fonte'

export function listarTimes(): Promise<Time[]> {
    return buscar('/times', () => timesMock)
}

export function obterTime(id: string): Promise<Time> {
    return buscar(`/times/${encodeURIComponent(id)}`, () => timesMock.find((t) => t.id === id))
}
