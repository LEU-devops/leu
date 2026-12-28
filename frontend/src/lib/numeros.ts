import { textos } from '../content/textos'
import type { Time } from '../types/site'

/** Full years since the league was founded (28/01/2005), as of `hoje`. */
export function anosDeHistoria(hoje = new Date()): number {
    const [ano, mes, dia] = textos.liga.fundacao.split('-').map(Number)
    let anos = hoje.getFullYear() - ano
    const antesDoAniversario = hoje.getMonth() + 1 < mes || (hoje.getMonth() + 1 === mes && hoje.getDate() < dia)
    if (antesDoAniversario) anos -= 1
    return anos
}

/** Distinct modalities among the teams (futsal masculino and feminino count as one). */
export function contarModalidades(times: Time[]): number {
    return new Set(times.map((t) => t.modalidade.trim().toLowerCase())).size
}

/** Made only once: a number that counts is written on every frame. */
const formato = new Intl.NumberFormat('pt-BR')

export function formatarNumero(valor: number): string {
    return formato.format(valor)
}
