import { apelidoDe } from '../../../data/atleticas'
import { edicoesDoEvento, idDaAtletica } from '../../../data/historicoCampeoes'
import type { Atletica } from '../../../types/site'

export type EventoComCampea = 'copa-eng' | 'copa-bixe' | 'jubileu'

export interface EventoOrganizado {
    slug: EventoComCampea
    nome: string
    /** One-line description. */
    frase: string
    logo?: string
    /** Site id (AAAMEC…) of the current champion, from the latest edition in data/historicoCampeoes.ts. */
    campeaAtual: string
}

/** Site id (AAAMEC…) and year of the champion of the latest edition of an event, from data/historicoCampeoes.ts. */
export function campeaAtualDe(evento: EventoComCampea): { id: string; ano: number } {
    const ultima = edicoesDoEvento(evento)[0]
    return { id: idDaAtletica(ultima.podio[0]), ano: ultima.ano }
}

/** The championships the LEU organises, in the order of the site. Apart from the ones it plays (dados.ts), whose results the home does not need to download. */
export const organizados: EventoOrganizado[] = [
    { slug: 'copa-eng', nome: 'COPA ENG', frase: 'O principal campeonato entre as atléticas das engenharias.', campeaAtual: campeaAtualDe('copa-eng').id },
    { slug: 'copa-bixe', nome: 'COPA BIXE', frase: 'A copa dos calouros, que abre o calendário esportivo.', campeaAtual: campeaAtualDe('copa-bixe').id },
    { slug: 'jubileu', nome: 'JUBILEU', frase: 'A gincana de integração que abre o ano da LEU.', logo: '/eventos/jubileu.webp', campeaAtual: campeaAtualDe('jubileu').id },
]

/** Shield of a champion: the one of the atléticas list, or the default file in public/logos while it loads. */
export function escudoDe(id: string, atleticas: Atletica[] | undefined): Pick<Atletica, 'sigla' | 'escudo'> {
    const atletica = atleticas?.find((a) => a.siglaCompleta === id)
    return { sigla: apelidoDe(id), escudo: atletica?.escudo ?? { url: `/logos/${id}.webp`, alt: `Escudo da atlética ${id}`, proporcao: 1 } }
}
