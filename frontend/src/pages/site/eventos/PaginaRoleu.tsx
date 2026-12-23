import Secao from '../../../components/site/Secao'
import { CabecalhoEvento, ComoFunciona, CorpoEvento, RodapeFonte } from './componentes'
import { eventosJson } from './dados'

function dataCurta(iso: string) {
    return new Date(`${iso}T12:00:00`).toLocaleDateString('pt-BR', { day: 'numeric', month: 'long', year: 'numeric' })
}

/** RoLEU: institutional description and the registered editions. */
export default function PaginaRoleu() {
    const edicoes = [...eventosJson.roleu.edicoes_registradas].sort((a, b) => b.ano - a.ano)
    return (
        <>
            <CabecalhoEvento nome="RoLEU" />
            <CorpoEvento>
                <ComoFunciona texto={eventosJson.roleu.comoFunciona} />
                <Secao titulo="Edições registradas" id="edicoes">
                    <ul className="m-0 list-none p-0">
                        {edicoes.map((e) => (
                            <li key={`${e.ano}-${e.data ?? ''}`} className="border-b border-leu-gray-200 py-3" title={e.fonte}>
                                <span className="num mr-3 font-semibold">{e.ano}</span>
                                {e.nome && <span className="mr-3">{e.nome}</span>}
                                {e.data && <span className="mr-3 text-[#4D483F]">{dataCurta(e.data)}</span>}
                                {e.obs && <span className="text-[#4D483F]">{e.obs}</span>}
                            </li>
                        ))}
                    </ul>
                </Secao>
                <RodapeFonte />
            </CorpoEvento>
        </>
    )
}
