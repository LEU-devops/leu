import { IconBottle, IconGift, IconHandSanitizer, IconHeartHandshake, IconShirt, IconSoup, type Icon } from '@tabler/icons-react'
import Secao from '../../../components/site/Secao'
import { anosSemEdicao } from '../../../data/historicoCampeoes'
import { paginasEventos } from '../../../data/paginasEventos'
import { cx } from '../../../lib/cx'
import { AberturaEvento, CabecalhoEvento, CampeasPorAno, CorpoEvento, FaixaVermelha, OutrosEventos, RankingAtleticas, RodapeFonte, TorcidaPorAno } from './componentes'
import { eventosJson } from './dados'

type Copa = 'copa-bixe' | 'copa-eng'

/** What was done in the last edition (the social2026 data), each number with the symbol of what it counts, on the red block of the page. */
function ImpactoSocial({ copa }: { copa: Copa }) {
    const s = eventosJson.social2026[copa === 'copa-eng' ? 'copa-eng-2026' : 'copa-bixe-2026'] as Record<string, number>
    const itens: [Icon, number, string, string][] =
        copa === 'copa-eng'
            ? [[IconSoup, s.alimentos_kg, 'kg', 'de alimentos'], [IconBottle, s.tampinhas_L, 'L', 'de tampinhas'], [IconGift, s.criancas_apadrinhadas, '', 'crianças apadrinhadas'], [IconHeartHandshake, s.participacoes_sociais, '', 'participações sociais']]
            : [[IconSoup, s.alimentos_kg, 'kg', 'de alimentos'], [IconShirt, s.roupas_kg, 'kg', 'de roupas'], [IconHandSanitizer, s.kits_higiene_itens, '', 'itens de kits de higiene']]
    return (
        <FaixaVermelha>
            <Secao titulo="Impacto social da última edição" id="impacto-social" empilhada>
                <ul className={cx('m-0 grid list-none grid-cols-2 gap-x-5 gap-y-10 p-0 leu-md:mt-4 leu-md:gap-x-10', itens.length === 4 ? 'leu-md:grid-cols-4' : 'leu-md:grid-cols-3')}>
                    {itens.map(([Icone, valor, unidade, rotulo]) => (
                        <li key={rotulo}>
                            <Icone stroke={1.25} aria-hidden="true" className="-ml-1 block size-14 leu-md:size-20" />
                            <p className="num m-0 mt-4 flex items-baseline gap-1.5 leading-none font-extrabold leu-md:mt-5"><span className="text-[clamp(34px,11.3vw,44px)] leu-md:text-[56px] leu-lg:text-[72px]">{valor.toLocaleString('pt-BR')}</span>{unidade && <span className="text-[clamp(16px,5.6vw,22px)] leu-lg:text-[32px]">{unidade}</span>}</p>
                            <p className="m-0 mt-2 leu-md:text-lg">{rotulo}</p>
                        </li>
                    ))}
                </ul>
            </Secao>
        </FaixaVermelha>
    )
}

/** Copa Bixe and Copa Eng: opening, ranking and champions of every year, Troféu Torcida and the social impact of the last edition. Champions only: 2nd and 3rd places do not show here. */
export default function PaginaCopa({ copa }: { copa: Copa }) {
    const nome = copa === 'copa-bixe' ? 'Copa Bixe' : 'Copa Eng'
    const texto = paginasEventos[copa]
    const online = copa === 'copa-eng' ? 'copa-e-ng' : undefined
    return (
        <>
            <CabecalhoEvento nome={nome} campea={copa} />
            <CorpoEvento>
                <AberturaEvento texto={texto} nasCopas />
                <Secao titulo="Ranking das atléticas" id="ranking" empilhada>
                    <RankingAtleticas evento={copa} online={online} />
                </Secao>
                <Secao titulo="Campeãs por ano" id="campeas" empilhada>
                    <CampeasPorAno evento={copa} nome={nome} online={online} semEdicao={anosSemEdicao[copa]}>
                        {copa === 'copa-eng' && <>Em 2020 e 2021, a Copa Eng foi online, com o nome de Copa <span className="whitespace-nowrap">E-ngenharia</span>. A AAAFEEC também venceu a Cyber Cup, em 2021.</>}
                    </CampeasPorAno>
                </Secao>
                <Secao titulo="Troféu Torcida" id="torcida" empilhada>
                    <TorcidaPorAno evento={copa} />
                </Secao>
                <ImpactoSocial copa={copa} />
                <OutrosEventos atual={copa} />
                <RodapeFonte fontes={texto.fontes} />
            </CorpoEvento>
        </>
    )
}
