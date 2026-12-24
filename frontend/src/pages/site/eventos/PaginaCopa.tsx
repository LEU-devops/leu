import Secao from '../../../components/site/Secao'
import { anosSemEdicao, torcidaDoEvento } from '../../../data/historicoCampeoes'
import { paginasEventos } from '../../../data/paginasEventos'
import { AberturaEvento, AtleticaComEscudo, CabecalhoEvento, CampeasPorAno, CorpoEvento, OutrosEventos, RankingAtleticas, RodapeFonte } from './componentes'
import { eventosJson } from './dados'

type Copa = 'copa-bixe' | 'copa-eng'

function ImpactoSocial({ copa }: { copa: Copa }) {
    const s = eventosJson.social2026[copa === 'copa-eng' ? 'copa-eng-2026' : 'copa-bixe-2026'] as Record<string, number>
    const itens: [number, string, string][] =
        copa === 'copa-eng'
            ? [[s.alimentos_kg, 'kg', 'de alimentos'], [s.tampinhas_L, 'L', 'de tampinhas'], [s.criancas_apadrinhadas, '', 'crianças apadrinhadas'], [s.participacoes_sociais, '', 'participações sociais']]
            : [[s.alimentos_kg, 'kg', 'de alimentos'], [s.roupas_kg, 'kg', 'de roupas'], [s.kits_higiene_itens, '', 'itens de kits de higiene']]
    return (
        <Secao titulo="Impacto social 2026" id="impacto-social">
            <ul className="m-0 grid list-none grid-cols-2 gap-x-6 gap-y-8 p-0 leu-md:grid-cols-[repeat(4,auto)] leu-md:justify-between">
                {itens.map(([valor, unidade, rotulo]) => (
                    <li key={rotulo}>
                        <p className="num m-0 flex items-baseline gap-1.5 leading-none font-extrabold"><span className="text-[36px] leu-md:text-[48px]">{valor.toLocaleString('pt-BR')}</span>{unidade && <span className="text-[20px] leu-md:text-[24px]">{unidade}</span>}</p>
                        <p className="m-0 mt-2 text-leu-gray-700">{rotulo}</p>
                    </li>
                ))}
            </ul>
        </Secao>
    )
}

/** Copa Bixe and Copa Engenharia: opening, ranking and champions of every year, Troféu Torcida and 2026 social impact. Champions only: 2nd and 3rd places do not show here. */
export default function PaginaCopa({ copa }: { copa: Copa }) {
    const nome = copa === 'copa-bixe' ? 'Copa Bixe' : 'Copa Engenharia'
    const torcida = torcidaDoEvento(copa)
    const texto = paginasEventos[copa]
    const online = copa === 'copa-eng' ? 'copa-e-ng' : undefined
    return (
        <>
            <CabecalhoEvento nome={nome} campea={copa} />
            <CorpoEvento>
                <AberturaEvento texto={texto} />
                <Secao titulo="Ranking das atléticas" id="ranking">
                    <RankingAtleticas evento={copa} online={online} />
                </Secao>
                <Secao titulo="Campeãs por ano" id="campeas">
                    <CampeasPorAno evento={copa} online={online} semEdicao={anosSemEdicao[copa]} />
                    {copa === 'copa-eng' && <p className="m-0 mt-8 max-w-[65ch] text-leu-gray-700">Em 2020 e 2021, a Copa Engenharia foi online, com o nome de Copa E-ngenharia. A AAAFEE também venceu a Cyber Cup, em 2021.</p>}
                </Secao>
                <Secao titulo="Troféu Torcida" id="torcida">
                    <ul className="m-0 grid list-none grid-cols-2 gap-x-6 gap-y-6 p-0 leu-md:grid-cols-4">
                        {torcida.map((t) => (
                            <li key={t.ano}><span className="num block text-leu-gray-700">{t.ano}</span><AtleticaComEscudo codigo={t.atletica} /></li>
                        ))}
                    </ul>
                </Secao>
                <ImpactoSocial copa={copa} />
                <OutrosEventos atual={copa} />
                <RodapeFonte fontes={texto.fontes} />
            </CorpoEvento>
        </>
    )
}
