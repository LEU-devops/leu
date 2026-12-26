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

/** "Basquete Masculino"; a mixed team has only the name of the sport. */
export function nomeDoTime(time: { modalidade: string; naipe: Naipe }): string {
    return time.naipe === 'misto' ? time.modalidade : `${time.modalidade} ${subtituloDoTime(time)}`
}
