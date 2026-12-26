import { anosSemEdicao } from '../../../../data/historicoCampeoes'
import { CampeasPorAno, RankingAtleticas } from '../componentes'
import Campeas from './Campeas'
import ImpactoSocial from './ImpactoSocial'
import PaginaDaLeu from './PaginaDaLeu'
import Torcida from './Torcida'

/** Copa Bixe and Copa Eng: the champions, by atlética or by year, Troféu Torcida and the social impact of the last edition. Champions only: 2nd and 3rd places do not show here. */
export default function PaginaCopa({ copa }: { copa: 'copa-bixe' | 'copa-eng' }) {
    const nome = copa === 'copa-bixe' ? 'COPA BIXE' : 'COPA ENG'
    const online = copa === 'copa-eng' ? 'copa-e-ng' : undefined
    return (
        <PaginaDaLeu
            evento={copa}
            nome={nome}
            nasCopas
            campeas={
                <Campeas
                    porAtletica={<RankingAtleticas evento={copa} online={online} />}
                    porAno={
                        <CampeasPorAno evento={copa} nome={nome} online={online} semEdicao={anosSemEdicao[copa]}>
                            {copa === 'copa-eng' && <>Em 2020 e 2021, a COPA ENG foi online, com o nome de Copa <span className="whitespace-nowrap">E-ngenharia</span>. A AAAFEEC também venceu a Cyber Cup, em 2021.</>}
                        </CampeasPorAno>
                    }
                />
            }
        >
            <Torcida evento={copa} />
            <ImpactoSocial copa={copa} />
        </PaginaDaLeu>
    )
}
