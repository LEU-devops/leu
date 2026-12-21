import { parceirosMock, propostaParceriaMock } from '../../mocks/parceiros'
import type { Parceiro, PropostaParceria } from '../../types/site'
import { buscar } from './fonte'

export function listarParceiros(): Promise<Parceiro[]> {
    return buscar('/parceiros', () => parceirosMock)
}

/** Sponsorship tiers and media kit. */
export function obterPropostaParceria(): Promise<PropostaParceria> {
    return buscar('/parceiros/proposta', () => propostaParceriaMock)
}
