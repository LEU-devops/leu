import TextoLongo from '../../../../components/site/TextoLongo'
import { RankingAtleticas } from '../componentes'
import { eventosJson } from '../dados'
import PaginaDaLeu from './PaginaDaLeu'
import Secao from './Secao'

const redes = { instagram: eventosJson.jubileu.instagram, cheers: 'https://cheers.com.br/pagina/jubileu~1813' }

/** JubiLEU: opening with Instagram and Cheers beside the name, and the ranking of the champions on record. */
export default function PaginaJubileu() {
    return (
        <PaginaDaLeu
            evento="jubileu"
            nome="JUBILEU"
            logo="/eventos/jubileu.webp"
            redes={redes}
            campeas={
                <Secao id="campeas" titulo="Campeãs" principal>
                    <RankingAtleticas evento="jubileu" />
                    <TextoLongo className="mt-6 text-leu-gray-700">A edição de 2018 terminou sem campeã. Em 2019 e 2021 não houve JUBILEU.</TextoLongo>
                </Secao>
            }
        />
    )
}
