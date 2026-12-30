import type { ReactNode } from 'react'
import { paginasEventos } from '../../../../data/paginasEventos'
import { BotaoSimbolo } from '../../../../components/site/patada/SimboloLeu'
import Paragrafos from '../../../../components/site/Paragrafos'
import TextoLongo from '../../../../components/site/TextoLongo'
import { textoCorrido } from '../../../../components/site/estilosPagina'
import { cx } from '../../../../lib/cx'
import ComNegrito from '../ComNegrito'
import { AsAtleticas, CabecalhoEvento, type RedesDoEvento } from '../componentes'
import type { EventoComCampea } from '../campeonatosDaLeu'
import GradeModalidades from '../GradeModalidades'
import ListaDeCampeonatos from '../ListaDeCampeonatos'
import ModalidadeDoAno from './ModalidadeDoAno'
import Passos from './Passos'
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
export default function PaginaDaLeu({ evento, nome, logo, redes, campeas, children }: { evento: EventoComCampea; nome: string; logo?: string; redes?: RedesDoEvento; campeas: ReactNode; children?: ReactNode }) {
    const texto = paginasEventos[evento]
    return (
        <div className={letras}>
            <CabecalhoEvento nome={nome} logo={logo} redes={redes} campea={evento} />
            <div className={corpo}>
                <Secao id="sobre" titulo="Sobre">
                    <Paragrafos texto={texto.sobre} className={paragrafo}>{(p) => <ComNegrito texto={p} />}</Paragrafos>
                    <div className="mt-8 flex items-center gap-4 leu-md:mt-10">
                        <BotaoSimbolo cor="preto" className="size-[72px] shrink-0 leu-md:size-20" />
                        <dl className="m-0">
                            <dt className="text-leu-gray-700">Organização</dt>
                            <dd className="m-0 mt-1 max-w-[30ch] text-lg leading-snug font-semibold text-pretty">{texto.organizacao.nome}</dd>
                        </dl>
                    </div>
                </Secao>
                {campeas}
                <Secao id="como-funciona" titulo="Como funciona">
                    {texto.passos ? <Passos passos={texto.passos} /> : <TextoLongo className={paragrafo}>{texto.comoFunciona}</TextoLongo>}
                    <h3 className={subtitulo}>Quem participa</h3>
                    <AsAtleticas fora={texto.naoParticipam} />
                    {texto.modalidades && (
                        <>
                            <h3 className={subtitulo}>Modalidades</h3>
                            <GradeModalidades
                                modalidades={texto.modalidades.filter((m) => m !== texto.rodizio?.par.nome && m !== texto.rodizio?.impar.nome)}
                                doAno={texto.rodizio && <ModalidadeDoAno evento={evento} rodizio={texto.rodizio} />}
                            />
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
                <Secao id="outros-campeonatos" titulo="Outros campeonatos"><ListaDeCampeonatos atual={evento} /></Secao>
            </div>
        </div>
    )
}
