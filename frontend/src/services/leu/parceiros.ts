import { clubLeuMock, parceirosMock, propostaParceriaMock } from '../../mocks/parceiros'
import type { ClubLeuOferta, InteresseParceria, Parceiro, PropostaParceria } from '../../types/site'
import { buscar, enviar } from './fonte'

export function listarParceiros(): Promise<Parceiro[]> {
    return buscar('/parceiros', () => parceirosMock)
}

/** Sponsorship tiers and media kit. */
export function obterPropostaParceria(): Promise<PropostaParceria> {
    return buscar('/parceiros/proposta', () => propostaParceriaMock)
}

export function obterClubLeu(): Promise<ClubLeuOferta> {
    return buscar('/club-leu', () => clubLeuMock)
}

/** "Quero ser parceiro" form. */
export function enviarInteresseParceria(dados: InteresseParceria): Promise<{ ok: true }> {
    return enviar('/parceiros/interesse', dados, { ok: true as const })
}
