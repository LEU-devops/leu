import { IconDroplet, IconGift, IconHandSanitizer, IconHeartHandshake, IconShirt, IconSoup } from '@tabler/icons-react'
import { textos } from '../../../content/textos'
import IconeLacre from '../../../data/IconeLacre'
import IconeTampinha from '../../../data/IconeTampinha'
import type { IconeEsporte } from '../../../data/iconesEsportes'
import { formatarNumero } from '../../../lib/numeros'
import type { BalancoSocial } from '../../../types/site'

const t = textos.social
type Item = { chave: 'alimentosKg' | (typeof t.grupos)[number]['itens'][number]['chave']; unidade?: string; rotulo: string }

const icones: Record<Item['chave'], IconeEsporte> = {
    alimentosKg: IconSoup,
    roupasKg: IconShirt,
    kitsHigiene: IconHandSanitizer,
    tampinhasL: IconeTampinha,
    lacresL: IconeLacre,
    doacoesSangue: IconDroplet,
    criancasApadrinhadas: IconGift,
    eventosSociais: IconHeartHandshake,
}

const itens: Item[] = [{ chave: 'alimentosKg', ...t.destaque }, ...t.grupos.flatMap((g): readonly Item[] => g.itens)]

export type NumeroSocial = Item & { valor: number; escrito: string; Icone: IconeEsporte }

/** Every number of the social balance, by key: value, unit, what it counts (content/textos.ts) and its symbol. */
export function numerosSociais(balanco: BalancoSocial): Record<Item['chave'], NumeroSocial> {
    return Object.fromEntries(itens.map((i) => [i.chave, { ...i, valor: balanco[i.chave], escrito: formatarNumero(balanco[i.chave]), Icone: icones[i.chave] }])) as Record<Item['chave'], NumeroSocial>
}
