import { Button } from '../../../../components/ui'
import TextoLongo from '../../../../components/site/TextoLongo'
import { rotasCopa } from '../../../../config/navegacao'
import { anosSemCampea } from '../../../../data/historicoCampeoes'
import { CampeasPorAno, RankingAtleticas } from '../componentes'
import Campeas from './Campeas'
import ImpactoSocial from './ImpactoSocial'
import PaginaDaLeu from './PaginaDaLeu'
import Secao from './Secao'
import Torcida from './Torcida'

/** Copa Bixe and Copa Eng: the champions, by atlética or by year, Troféu Torcida and the social impact of the last edition. Champions only: 2nd and 3rd places do not show here. */
export default function PaginaCopa({ copa }: { copa: 'copa-bixe' | 'copa-eng' }) {
    const nome = copa === 'copa-bixe' ? 'COPA BIXE' : 'COPA ENG'
    const online = copa === 'copa-eng' ? 'copa-e-ng' : undefined
    return (
        <PaginaDaLeu
            evento={copa}
            nome={nome}
            campeas={
                <Campeas
                    porAtletica={<RankingAtleticas evento={copa} online={online} />}
                    porAno={
                        <CampeasPorAno evento={copa} nome={nome} online={online} semEdicao={anosSemCampea[copa]}>
                            {copa === 'copa-eng' && <>Em 2020 e 2021, a COPA ENG foi online, com o nome de Copa <span className="whitespace-nowrap">E-ngenharia</span>. A FEEC também venceu a Cyber Cup, em 2021.</>}
                        </CampeasPorAno>
                    }
                />
            }
        >
            <Secao id="ao-vivo" titulo="Ao vivo">
                <TextoLongo className="m-0 max-w-[65ch] text-leu-gray-700">Tabela de jogos, chaveamentos, provas e pontuação da edição em andamento, atualizados durante a copa.</TextoLongo>
                <Button to={rotasCopa.live} className="mt-6">Acompanhar ao vivo</Button>
            </Secao>
            <Torcida evento={copa} />
            <ImpactoSocial copa={copa} />
        </PaginaDaLeu>
    )
}
