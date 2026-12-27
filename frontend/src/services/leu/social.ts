import { balancoSocialMock } from '../../mocks/social'
import type { BalancoSocial } from '../../types/site'
import { buscar } from './fonte'

export function obterBalancoSocial(): Promise<BalancoSocial> {
    return buscar('/balanco-social', () => balancoSocialMock)
}
