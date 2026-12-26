import { textos } from '../../../content/textos'
import { formatarNumero } from '../../../lib/numeros'
import type { BalancoSocial } from '../../../types/site'

const t = textos.social
type Item = { chave: 'alimentosKg' | (typeof t.grupos)[number]['itens'][number]['chave']; unidade?: string; rotulo: string }

const itens: Item[] = [{ chave: 'alimentosKg', ...t.destaque }, ...t.grupos.flatMap((g): readonly Item[] => g.itens)]

export type NumeroSocial = Item & { valor: number; escrito: string }

/** Every number of the social balance, by key: value, unit, and what it counts (content/textos.ts). */
export function numerosSociais(balanco: BalancoSocial): Record<Item['chave'], NumeroSocial> {
    return Object.fromEntries(itens.map((i) => [i.chave, { ...i, valor: balanco[i.chave], escrito: formatarNumero(balanco[i.chave]) }])) as Record<Item['chave'], NumeroSocial>
}
