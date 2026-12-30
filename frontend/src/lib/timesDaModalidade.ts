import { chaveEsporte } from '../data/iconesEsportes'
import type { Time } from '../types/site'

/**
 * Team of the site that matches a modality written as in the results ("Handebol Feminino", "Tênis (masculino e
 * feminino)", "Futebol de Campo"): same sport and, when the name has a naipe, the same naipe (or a mixed team).
 * Without a naipe it only matches when the sport has a single team. No match: undefined (no link).
 */
export function timeDaModalidade(nome: string, times: Time[]): Time | undefined {
    const semParenteses = nome.replace(/\(.*?\)/g, '').trim()
    const palavras = semParenteses.split(/\s+/)
    const ultima = palavras[palavras.length - 1]?.toLowerCase()
    const naipe = ultima === 'masculino' || ultima === 'feminino' ? ultima : null
    const esporte = naipe ? palavras.slice(0, -1).join(' ') : semParenteses
    // The team of the e-sports has a name of its own.
    const chave = /^e-sports$/i.test(esporte) ? 'cybears' : chaveEsporte(esporte)
    const doEsporte = times.filter((t) => chaveEsporte(t.modalidade) === chave)
    if (doEsporte.length === 0) return undefined
    if (!naipe) return doEsporte.length === 1 ? doEsporte[0] : undefined
    return doEsporte.find((t) => t.naipe === naipe) ?? doEsporte.find((t) => t.naipe === 'misto')
}
