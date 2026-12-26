import { cursosEscritos } from '../../../data/atleticas'
import { nomeEvento, type Evento } from '../../../data/historicoCampeoes'
import type { Atletica } from '../../../types/site'
import { campeaAtualDe, type EventoComCampea } from '../eventos/dados'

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

/** "É a atual campeã da COPA ENG e da COPA BIXE.", or nothing. */
function campeaAgora(id: string): string {
    const titulos = COM_CAMPEA.filter((e) => campeaAtualDe(e)?.id === id).map(do_)
    return titulos.length > 0 ? ` É a atual campeã ${new Intl.ListFormat('pt-BR').format(titulos)}.` : ''
}

/** About an atlética that has not sent its own text: only what the site knows about it. */
export function textoSobrePadrao(atletica: Atletica): string {
    const cursos = cursosDaAtletica(atletica)
    return `A ${atletica.siglaCompleta} é a atlética dos alunos de ${cursos || 'engenharia'} da Unicamp.${campeaAgora(atletica.siglaCompleta)}\n\nÉ ela que monta os times para a COPA ENG e a COPA BIXE, leva a torcida para os jogos e junta calouros e veteranos no JUBILEU, a gincana que abre o ano.`
}
