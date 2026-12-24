import { IconBottle, IconGift, IconHeartHandshake, IconSoup, type Icon } from '@tabler/icons-react'
import { eventosJson } from '../dados'
import Secao from './Secao'

/** What was done in the last edition (the social2026 data), each number with the symbol of what it counts, on the red block of the page. The colour is a shadow cut at the sides, so it does not widen the page. */
export default function ImpactoSocial() {
    const s = eventosJson.social2026['copa-eng-2026'] as Record<string, number>
    const itens: [Icon, number, string, string][] = [
        [IconSoup, s.alimentos_kg, 'kg', 'de alimentos'],
        [IconBottle, s.tampinhas_L, 'L', 'de tampinhas'],
        [IconGift, s.criancas_apadrinhadas, '', 'crianças apadrinhadas'],
        [IconHeartHandshake, s.participacoes_sociais, '', 'participações sociais'],
    ]
    return (
        <div data-faixa className="on-dark bg-leu-red text-leu-paper shadow-[0_0_0_100vmax_var(--color-leu-red)] [clip-path:inset(0_-100vmax)]">
            <Secao id="impacto-social" titulo="Impacto social da última edição" principal>
                <ul className="m-0 grid list-none grid-cols-2 gap-x-5 gap-y-10 p-0 leu-md:mt-4 leu-md:grid-cols-4 leu-md:gap-x-10">
                    {itens.map(([Icone, valor, unidade, rotulo]) => (
                        <li key={rotulo}>
                            <Icone stroke={1.25} aria-hidden="true" className="-ml-1 block size-14 leu-md:size-20" />
                            <p className="num m-0 mt-4 flex items-baseline gap-1.5 leading-none font-extrabold leu-md:mt-5"><span className="text-[clamp(34px,11.3vw,44px)] leu-md:text-[56px] leu-lg:text-[72px]">{valor.toLocaleString('pt-BR')}</span>{unidade && <span className="text-[clamp(16px,5.6vw,22px)] leu-lg:text-[32px]">{unidade}</span>}</p>
                            <p className="m-0 mt-2 leu-md:text-lg">{rotulo}</p>
                        </li>
                    ))}
                </ul>
            </Secao>
        </div>
    )
}
