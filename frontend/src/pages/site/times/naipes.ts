import type { Naipe } from '../../../types/site'

export const rotuloNaipe: Record<Naipe, string> = {
    masculino: 'Masculino',
    feminino: 'Feminino',
    misto: 'Misto',
}

export type FiltroNaipe = 'todos' | Naipe

export const opcoesNaipe: { id: FiltroNaipe; rotulo: string }[] = [
    { id: 'todos', rotulo: 'Todos' },
    { id: 'masculino', rotulo: 'Masculino' },
    { id: 'feminino', rotulo: 'Feminino' },
    { id: 'misto', rotulo: 'Misto' },
]

/** Subtitle of a team: its naipe, except the e-sports team, which is shown as "E-Sports". */
export function subtituloDoTime(time: { modalidade: string; naipe: Naipe }): string {
    return time.modalidade.trim().toLowerCase() === 'cybears' ? 'E-Sports' : rotuloNaipe[time.naipe]
}
