import { textos } from '../content/textos'
import type { Atletica, Time } from '../types/site'

/** Full years since the league was founded (28/01/2005), as of `hoje`. */
export function anosDeHistoria(hoje = new Date()): number {
    const [ano, mes, dia] = textos.liga.fundacao.split('-').map(Number)
    let anos = hoje.getFullYear() - ano
    const antesDoAniversario = hoje.getMonth() + 1 < mes || (hoje.getMonth() + 1 === mes && hoje.getDate() < dia)
    if (antesDoAniversario) anos -= 1
    return anos
}

/** Numbers shown on the site. Always derived from the data, never typed in. */
export function calcularNumeros(atleticas: Atletica[], times: Time[], hoje = new Date()) {
    const cursos = new Set(atleticas.flatMap((a) => a.cursos.map((c) => c.trim().toLowerCase())))
    const modalidades = new Set(times.map((t) => t.modalidade.trim().toLowerCase()))
    return {
        anosDeHistoria: anosDeHistoria(hoje),
        atleticas: atleticas.length,
        cursos: cursos.size,
        modalidades: modalidades.size,
    }
}

export function formatarNumero(valor: number): string {
    return new Intl.NumberFormat('pt-BR').format(valor)
}
