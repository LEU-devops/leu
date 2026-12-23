import type { Naipe } from '../../../types/site'

const rotuloNaipe: Record<Naipe, string> = {
    masculino: 'Masculino',
    feminino: 'Feminino',
    misto: 'Misto',
}

/** Subtitle of a team: its naipe, except the e-sports team, which is shown as "E-Sports". */
export function subtituloDoTime(time: { modalidade: string; naipe: Naipe }): string {
    return time.modalidade.trim().toLowerCase() === 'cybears' ? 'E-Sports' : rotuloNaipe[time.naipe]
}
