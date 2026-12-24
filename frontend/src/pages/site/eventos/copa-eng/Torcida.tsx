import { TorcidaPorAno } from '../componentes'
import Secao from './Secao'

export default function Torcida() {
    return (
        <Secao id="torcida" titulo="Troféu Torcida" principal>
            <TorcidaPorAno evento="copa-eng" />
        </Secao>
    )
}
