import type { EstadoAsync } from '../../../hooks/useAsync'
import type { CategoriaBeneficio, Parceiro, TipoOutroParceiro } from '../../../types/site'

export type EstadoParceiros = EstadoAsync<Parceiro[]> & { recarregar: () => void }

export const rotuloCategoria: Record<CategoriaBeneficio, string> = {
    academia: 'Academia',
    alimentacao: 'Alimentação',
    saude: 'Saúde',
    bares: 'Bares',
    servicos: 'Serviços',
}

export const rotuloTipoOutro: Record<TipoOutroParceiro, string> = {
    projeto_social: 'Projeto social',
    entidade: 'Entidade',
    iniciativa: 'Iniciativa',
}
