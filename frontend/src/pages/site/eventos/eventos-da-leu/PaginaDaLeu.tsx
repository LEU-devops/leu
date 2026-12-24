import type { ReactNode } from 'react'
import { paginasEventos } from '../../../../data/paginasEventos'
import ComNegrito from '../ComNegrito'
import { AsAtleticas, CabecalhoEvento, RodapeFonte, type RedesDoEvento } from '../componentes'
import type { EventoComCampea } from '../dados'
import FaixaModalidades from '../FaixaModalidades'
import OutrosCampeonatos from './OutrosCampeonatos'
import Secao from './Secao'

/** The strip of modalities, the last line and the top come from shared components: only here their small letters follow the scale of the page. */
const letras = '[&_header_.text-sm]:text-base [&_section:has(>#modalidades)_.condensada]:text-[24px] [&_section:has(>#modalidades)_button]:text-base [&_p.text-sm]:text-base'

const corpo = 'container-site [&>*+*]:border-t [&>*+*]:border-leu-gray-200 [&>[data-faixa]]:border-t-0 [&>[data-faixa]+*]:border-t-0'

/**
 * Page of a competition organised by the LEU (Copa Eng, Copa Bixe and JubiLEU), the same for the three: cover, about, who
 * takes part, how it works, modalities (or the kinds of challenge), the results of each one (`children`) and the way out.
 * `redes` shows beside the name.
 */
export default function PaginaDaLeu({ evento, nome, logo, nasCopas, redes, children }: { evento: EventoComCampea; nome: string; logo?: string; nasCopas?: boolean; redes?: RedesDoEvento; children: ReactNode }) {
    const texto = paginasEventos[evento]
    return (
        <div className={letras}>
            <CabecalhoEvento nome={nome} logo={logo} redes={redes} campea={evento} />
            <div className={corpo}>
                <Secao id="sobre" titulo="Sobre">
                    <p className="m-0 max-w-[56ch] text-[24px] leading-[1.4] font-medium text-pretty"><ComNegrito texto={texto.sobre} /></p>
                    <div className="mt-8 flex items-center gap-4 leu-md:mt-10">
                        <img src={texto.organizacao.simbolo} alt="" width={80} height={80} decoding="async" className="block size-[72px] shrink-0 object-contain leu-md:size-20" />
                        <dl className="m-0">
                            <dt className="text-leu-gray-700">Organização</dt>
                            <dd className="m-0 mt-1 max-w-[30ch] text-lg leading-snug font-semibold text-pretty">{texto.organizacao.nome}</dd>
                        </dl>
                    </div>
                </Secao>
                <Secao id="quem-participa" titulo="Quem participa"><AsAtleticas nasCopas={nasCopas} /></Secao>
                <Secao id="como-funciona" titulo="Como funciona">
                    <p className="m-0 max-w-[65ch] text-lg leading-[1.6] text-pretty">{texto.comoFunciona}</p>
                </Secao>
                {texto.provas && (
                    <Secao id="provas" titulo="Provas">
                        <ul className="m-0 -mt-4 grid list-none gap-x-10 p-0 sm:grid-cols-2 leu-md:grid-cols-3">
                            {texto.provas.map((p) => (
                                <li key={p.nome} className="border-b border-leu-gray-200 py-4 last:border-b-0 last:pb-0 sm:nth-last-[-n+2]:border-b-0 leu-md:py-6 leu-md:nth-last-[-n+3]:border-b-0">
                                    <p className="m-0 text-lg leading-snug font-semibold">{p.nome}</p>
                                    <p className="m-0 mt-1 text-leu-gray-700">{p.texto}</p>
                                </li>
                            ))}
                        </ul>
                    </Secao>
                )}
                {texto.modalidades && (
                    <Secao id="modalidades" titulo="Modalidades" empilhada>
                        <FaixaModalidades modalidades={texto.modalidades} />
                        {texto.notaModalidades && <p className="m-0 mt-2 max-w-[65ch] text-leu-gray-700 motion-reduce:mt-8">{texto.notaModalidades}</p>}
                    </Secao>
                )}
                {children}
                <OutrosCampeonatos atual={evento} />
                <RodapeFonte fontes={texto.fontes} />
            </div>
        </div>
    )
}
