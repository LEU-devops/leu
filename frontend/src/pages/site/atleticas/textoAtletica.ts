import { cursosEscritos } from '../../../data/atleticas'
import { nomeEvento, type Evento } from '../../../data/historicoCampeoes'
import { paginasEventos } from '../../../data/paginasEventos'
import type { Atletica } from '../../../types/site'
import { campeaAtualDe, type EventoComCampea } from '../eventos/campeonatosDaLeu'

const ADJETIVOS = new Set(['elétrica', 'mecânica', 'civil', 'química', 'agrícola', 'ambiental'])

/** "Engenharia Elétrica e Engenharia de Computação": the courses as already stored, written out in full. */
export function cursosPorExtenso(cursos: string[]): string {
    const nomes = cursos.map((c) => `Engenharia ${ADJETIVOS.has(c.trim().toLowerCase()) ? '' : 'de '}${c.trim()}`)
    return nomes.length > 1 ? `${nomes.slice(0, -1).join(', ')} e ${nomes[nomes.length - 1]}` : (nomes[0] ?? '')
}

/** Courses of an atlética as shown on the site: the hand-written text, if any, else built from the list. */
export function cursosDaAtletica(atletica: Atletica): string {
    return cursosEscritos[atletica.sigla] ?? cursosPorExtenso(atletica.cursos)
}

const COM_CAMPEA: EventoComCampea[] = ['copa-eng', 'copa-bixe', 'jubileu']
const do_ = (evento: Evento) => `${evento === 'jubileu' ? 'do' : 'da'} ${nomeEvento[evento]}`

/** "Atual campeã da COPA ENG", from the latest edition of each championship of the LEU, or nothing. */
export function campeaAgora(id: string): string | undefined {
    const titulos = COM_CAMPEA.filter((e) => campeaAtualDe(e)?.id === id).map(do_)
    return titulos.length > 0 ? `Atual campeã ${new Intl.ListFormat('pt-BR').format(titulos)}` : undefined
}

export function textoSobrePadrao(atletica: Atletica, total: number): string {
    const cursos = cursosDaAtletica(atletica)
    const noJubileu = !paginasEventos.jubileu.naoParticipam?.includes(atletica.siglaCompleta)
    return `A ${atletica.siglaCompleta} é a atlética dos alunos de ${cursos || 'engenharia'} da Unicamp. É ela que monta os times para a COPA ENG e a COPA BIXE, leva a torcida para os jogos, vende produtos e reúne calouros e veteranos${noJubileu ? ' no JUBILEU, a gincana que abre o ano' : ''}.\n\nCom outras ${total - 1} atléticas, ela forma a LEU, a liga das engenharias. Por isso, quem joga pela ${atletica.siglaCompleta} contra os outros cursos também pode jogar ao lado deles, no time da Engenharia Unicamp.`
}
