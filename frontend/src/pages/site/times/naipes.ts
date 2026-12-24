import type { Naipe } from '../../../types/site'

const rotuloNaipe: Record<Naipe, string> = {
    masculino: 'Masculino',
    feminino: 'Feminino',
    misto: 'Misto',
}

/** Subtitle of a team: its naipe. */
export function subtituloDoTime(time: { naipe: Naipe }): string {
    return rotuloNaipe[time.naipe]
}
