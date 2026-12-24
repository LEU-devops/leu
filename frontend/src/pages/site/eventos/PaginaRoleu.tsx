import Secao from '../../../components/site/Secao'
import { paginasEventos } from '../../../data/paginasEventos'
import { AberturaEvento, CabecalhoEvento, CorpoEvento, OutrosEventos, RodapeFonte } from './componentes'
import { eventosJson } from './dados'

function dataCurta(iso: string) {
    return new Date(`${iso}T12:00:00`).toLocaleDateString('pt-BR', { day: 'numeric', month: 'long', year: 'numeric' })
}

/** RoLEU: opening and the registered editions. */
export default function PaginaRoleu() {
    const edicoes = [...eventosJson.roleu.edicoes_registradas].sort((a, b) => b.ano - a.ano)
    return (
        <>
            <CabecalhoEvento nome="RoLEU" />
            <CorpoEvento>
                <AberturaEvento texto={paginasEventos.roleu} />
                <Secao titulo="Edições" id="edicoes">
                    <ul className="m-0 list-none p-0">
                        {edicoes.map((e) => (
                            <li key={`${e.ano}-${e.data ?? ''}`} className="grid grid-cols-[4.5rem_1fr] items-baseline border-b border-leu-gray-200 py-4 first:pt-0 last:border-b-0 last:pb-0 sm:grid-cols-[6rem_1fr]">
                                <span className="num text-[22px] leading-none font-extrabold leu-md:text-[28px]">{e.ano}</span>
                                <span className="text-leu-gray-700">{[e.nome, e.data && dataCurta(e.data), e.obs && e.obs[0].toUpperCase() + e.obs.slice(1)].filter(Boolean).join(', ') || 'Data não registrada'}</span>
                            </li>
                        ))}
                    </ul>
                </Secao>
                <OutrosEventos atual="roleu" />
                <RodapeFonte fontes={paginasEventos.roleu.fontes} />
            </CorpoEvento>
        </>
    )
}
