import type { EstadoAsync } from '../../../hooks/useAsync'
import type { Parceiro, TipoOutroParceiro } from '../../../types/site'

export type EstadoParceiros = EstadoAsync<Parceiro[]> & { recarregar: () => void }

export const rotuloTipoOutro: Record<TipoOutroParceiro, string> = {
    projeto_social: 'Projeto social',
    entidade: 'Entidade',
    iniciativa: 'Iniciativa',
}
