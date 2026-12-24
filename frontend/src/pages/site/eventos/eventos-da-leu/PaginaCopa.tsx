import { anosSemEdicao } from '../../../../data/historicoCampeoes'
import { CampeasPorAno, RankingAtleticas } from '../componentes'
import ImpactoSocial from './ImpactoSocial'
import PaginaDaLeu from './PaginaDaLeu'
import Secao from './Secao'
import Torcida from './Torcida'

/** Copa Bixe and Copa Eng: ranking and champions of every year, Troféu Torcida and the social impact of the last edition. Champions only: 2nd and 3rd places do not show here. */
export default function PaginaCopa({ copa }: { copa: 'copa-bixe' | 'copa-eng' }) {
    const nome = copa === 'copa-bixe' ? 'Copa Bixe' : 'Copa Eng'
    const online = copa === 'copa-eng' ? 'copa-e-ng' : undefined
    return (
        <PaginaDaLeu evento={copa} nome={nome} nasCopas>
            <Secao id="ranking" titulo="Ranking das atléticas" principal>
                <RankingAtleticas evento={copa} online={online} />
            </Secao>
            <Secao id="campeas" titulo="Campeãs por ano" empilhada>
                <CampeasPorAno evento={copa} nome={nome} online={online} semEdicao={anosSemEdicao[copa]}>
                    {copa === 'copa-eng' && <>Em 2020 e 2021, a Copa Eng foi online, com o nome de Copa <span className="whitespace-nowrap">E-ngenharia</span>. A AAAFEEC também venceu a Cyber Cup, em 2021.</>}
                </CampeasPorAno>
            </Secao>
            <Torcida evento={copa} />
            <ImpactoSocial copa={copa} />
        </PaginaDaLeu>
    )
}
