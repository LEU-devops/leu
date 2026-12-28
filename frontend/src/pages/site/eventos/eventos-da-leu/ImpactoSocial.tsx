import { IconGift, IconHandSanitizer, IconHeartHandshake, IconShirt, IconSoup } from '@tabler/icons-react'
import type { IconeEsporte } from '../../../../data/iconesEsportes'
import IconeTampinha from '../../../../data/IconeTampinha'
import { cx } from '../../../../lib/cx'
import { eventosJson } from '../dados'
import Secao from './Secao'

/** What was done in the last edition (the social2026 data), each number with the symbol of what it counts, on the red block of the page. The colour is a shadow cut at the sides, so it does not widen the page. */
export default function ImpactoSocial({ copa }: { copa: 'copa-bixe' | 'copa-eng' }) {
    const s = eventosJson.social2026[copa === 'copa-eng' ? 'copa-eng-2026' : 'copa-bixe-2026'] as Record<string, number>
    const itens: [IconeEsporte, number, string, string][] =
        copa === 'copa-eng'
            ? [[IconSoup, s.alimentos_kg, 'kg', 'de alimentos'], [IconeTampinha, s.tampinhas_L, 'L', 'de tampinhas'], [IconGift, s.criancas_apadrinhadas, '', 'crianças apadrinhadas'], [IconHeartHandshake, s.participacoes_sociais, '', 'participações sociais']]
            : [[IconSoup, s.alimentos_kg, 'kg', 'de alimentos'], [IconShirt, s.roupas_kg, 'kg', 'de roupas'], [IconHandSanitizer, s.kits_higiene_itens, '', 'itens de kits de higiene']]
    return (
        <div data-faixa data-cor-menu className="on-dark bg-leu-red text-leu-paper shadow-[0_0_0_100vmax_var(--color-leu-red)] [clip-path:inset(0_-100vmax)]">
            <Secao id="impacto-social" titulo="Impacto social da última edição" principal>
                <ul className={cx('m-0 grid list-none grid-cols-2 gap-x-5 gap-y-10 p-0 leu-md:mt-4 leu-md:gap-x-10', itens.length === 4 ? 'leu-md:grid-cols-4' : 'leu-md:grid-cols-3')}>
                    {itens.map(([Icone, valor, unidade, rotulo]) => (
                        <li key={rotulo}>
                            <Icone stroke={1.25} aria-hidden="true" className="-ml-1 block size-14 leu-md:size-20" />
                            <p className="num m-0 mt-4 flex items-baseline gap-1.5 leading-none font-extrabold leu-md:mt-5"><span className="text-[36px] leu-md:text-[56px]">{valor.toLocaleString('pt-BR')}</span>{unidade && <span className="text-[18px] leu-md:text-[32px]">{unidade}</span>}</p>
                            <p className="m-0 mt-2 leu-md:text-lg">{rotulo}</p>
                        </li>
                    ))}
                </ul>
            </Secao>
        </div>
    )
}
