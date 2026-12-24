import { anosSemEdicao } from '../../../../data/historicoCampeoes'
import { CampeasPorAno, RankingAtleticas } from '../componentes'
import Secao from './Secao'

export default function Ranking() {
    return (
        <>
            <Secao id="ranking" titulo="Ranking das atléticas" principal>
                <RankingAtleticas evento="copa-eng" online="copa-e-ng" />
            </Secao>
            <Secao id="campeas" titulo="Campeãs por ano" empilhada>
                <CampeasPorAno evento="copa-eng" nome="Copa Eng" online="copa-e-ng" semEdicao={anosSemEdicao['copa-eng']}>
                    Em 2020 e 2021, a Copa Eng foi online, com o nome de Copa <span className="whitespace-nowrap">E-ngenharia</span>. A AAAFEEC também venceu a Cyber Cup, em 2021.
                </CampeasPorAno>
            </Secao>
        </>
    )
}
