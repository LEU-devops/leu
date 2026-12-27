import type { ReactNode } from 'react'
import { paginasEventos } from '../../../../data/paginasEventos'
import Paragrafos from '../../../../components/site/Paragrafos'
import TextoLongo from '../../../../components/site/TextoLongo'
import { textoCorrido } from '../../../../components/site/estilosPagina'
import { cx } from '../../../../lib/cx'
import ComNegrito from '../ComNegrito'
import { AsAtleticas, CabecalhoEvento, RodapeFonte, type RedesDoEvento } from '../componentes'
import type { EventoComCampea } from '../dados'
import GradeModalidades from '../GradeModalidades'
import OutrosCampeonatos from './OutrosCampeonatos'
import Secao from './Secao'

/** The last line and the top come from shared components: only here their small letters follow the scale of the page. */
const letras = '[&_header_.text-sm]:text-base [&_p.text-sm]:text-base'

const paragrafo = cx(textoCorrido, 'max-w-none')

/** Parts of "Como funciona". */
const subtitulo = 'm-0 mt-10 mb-4 text-[length:22px] leu-md:mt-14 leu-md:mb-5 leu-md:text-[length:24px]'

const corpo = 'container-site [&>*+*]:border-t [&>*+*]:border-leu-gray-200 [&>[data-faixa]]:border-t-0 [&>[data-faixa]+*]:border-t-0'

/**
 * Page of a competition organised by the LEU (Copa Eng, Copa Bixe and JubiLEU), the same for the three: cover, about, the
 * champions (`campeas`), how it works with who takes part and the modalities (or the kinds of challenge), what only that one
 * has (`children`) and the way out. `redes` shows beside the name.
 */
export default function PaginaDaLeu({ evento, nome, logo, nasCopas, redes, campeas, children }: { evento: EventoComCampea; nome: string; logo?: string; nasCopas?: boolean; redes?: RedesDoEvento; campeas: ReactNode; children?: ReactNode }) {
    const texto = paginasEventos[evento]
    return (
        <div className={letras}>
            <CabecalhoEvento nome={nome} logo={logo} redes={redes} campea={evento} />
            <div className={corpo}>
                <Secao id="sobre" titulo="Sobre">
                    <Paragrafos texto={texto.sobre} className={paragrafo}>{(p) => <ComNegrito texto={p} />}</Paragrafos>
                    <div className="mt-8 flex items-center gap-4 leu-md:mt-10">
                        <img src={texto.organizacao.simbolo} alt="" width={80} height={80} decoding="async" className="block size-[72px] shrink-0 object-contain leu-md:size-20" />
                        <dl className="m-0">
                            <dt className="text-leu-gray-700">Organização</dt>
                            <dd className="m-0 mt-1 max-w-[30ch] text-lg leading-snug font-semibold text-pretty">{texto.organizacao.nome}</dd>
                        </dl>
                    </div>
                </Secao>
                {campeas}
                <Secao id="como-funciona" titulo="Como funciona">
                    <TextoLongo className={paragrafo}>{texto.comoFunciona}</TextoLongo>
                    <h3 className={subtitulo}>Quem participa</h3>
                    <AsAtleticas nasCopas={nasCopas} />
                    {texto.modalidades && (
                        <>
                            <h3 className={subtitulo}>Modalidades</h3>
                            <GradeModalidades modalidades={texto.modalidades} />
                            {texto.notaModalidades && <TextoLongo className="mt-6 max-w-[65ch] text-leu-gray-700">{texto.notaModalidades}</TextoLongo>}
                        </>
                    )}
                </Secao>
                {texto.provas && (
                    <Secao id="provas" titulo="Provas">
                        <ul className="m-0 -mt-4 grid list-none gap-x-10 p-0 sm:grid-cols-2 leu-md:grid-cols-3">
                            {texto.provas.map((p) => (
                                <li key={p.nome} className="border-b border-leu-gray-200 py-4 last:border-b-0 last:pb-0 sm:nth-last-[-n+2]:border-b-0 leu-md:py-6 leu-md:nth-last-[-n+3]:border-b-0">
                                    <p className="m-0 text-lg leading-snug font-semibold">{p.nome}</p>
                                    <TextoLongo className="mt-1 text-leu-gray-700">{p.texto}</TextoLongo>
                                </li>
                            ))}
                        </ul>
                    </Secao>
                )}
                {children}
                <OutrosCampeonatos atual={evento} />
                <RodapeFonte fontes={texto.fontes} />
            </div>
        </div>
    )
}
