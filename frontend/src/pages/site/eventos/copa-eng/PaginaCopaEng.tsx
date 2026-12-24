import { paginasEventos } from '../../../../data/paginasEventos'
import ComNegrito from '../ComNegrito'
import { AsAtleticas, CabecalhoEvento, RodapeFonte } from '../componentes'
import FaixaModalidades from '../FaixaModalidades'
import ImpactoSocial from './ImpactoSocial'
import OutrosCampeonatos from './OutrosCampeonatos'
import Ranking from './Ranking'
import Secao from './Secao'
import Torcida from './Torcida'

const texto = paginasEventos['copa-eng']

const textoDoSobre = 'm-0 max-w-[46ch] text-[22px] leading-[1.4] font-medium text-pretty leu-md:text-[28px] leu-md:leading-[1.35] leu-lg:text-[32px] leu-lg:leading-[1.3]'

const corpo = 'container-site [&>*+*]:border-t [&>*+*]:border-leu-gray-200 [&>[data-faixa]]:border-t-0 [&>[data-faixa]+*]:border-t-0'

function Sobre() {
    return (
        <Secao id="sobre" titulo="Sobre">
            <p className={textoDoSobre}><ComNegrito texto={texto.sobre} /></p>
            <div className="mt-8 flex items-center gap-4 leu-md:mt-10">
                <img src={texto.organizacao.simbolo} alt="" width={80} height={80} decoding="async" className="block size-[72px] shrink-0 object-contain leu-md:size-20" />
                <dl className="m-0">
                    <dt className="text-leu-gray-700">Organização</dt>
                    <dd className="m-0 mt-1 max-w-[30ch] text-lg leading-snug font-semibold text-pretty">{texto.organizacao.nome}</dd>
                </dl>
            </div>
        </Secao>
    )
}

function ComoFunciona() {
    return (
        <Secao id="como-funciona" titulo="Como funciona">
            <p className="m-0 max-w-[65ch] text-lg leading-[1.6] text-pretty">{texto.comoFunciona}</p>
        </Secao>
    )
}

/** Copa Eng: opening, ranking and champions of every year, Troféu Torcida and the social impact of the last edition. Champions only: 2nd and 3rd places do not show here. */
export default function PaginaCopaEng() {
    return (
        <>
            <CabecalhoEvento nome="Copa Eng" campea="copa-eng" />
            <div className={corpo}>
                <Sobre />
                <Secao id="quem-participa" titulo="Quem participa"><AsAtleticas nasCopas /></Secao>
                <ComoFunciona />
                <Secao id="modalidades" titulo="Modalidades" empilhada><FaixaModalidades modalidades={texto.modalidades!} /></Secao>
                <Ranking />
                <Torcida />
                <ImpactoSocial />
                <OutrosCampeonatos />
                <RodapeFonte fontes={texto.fontes} />
            </div>
        </>
    )
}
