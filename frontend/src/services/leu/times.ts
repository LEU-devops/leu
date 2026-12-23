import { timesMock } from '../../mocks/times'
import type { Time } from '../../types/site'
import { buscar } from './fonte'

export function listarTimes(): Promise<Time[]> {
    return buscar('/times', () => timesMock)
}
