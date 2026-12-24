import Secao from '../../../components/site/Secao'
import { IconBrandInstagram, IconShoppingBag } from '@tabler/icons-react'
import { paginasEventos } from '../../../data/paginasEventos'
import { AberturaEvento, CabecalhoEvento, CorpoEvento, FaixaDeCor, OutrosEventos, RankingAtleticas, RodapeFonte } from './componentes'
import { eventosJson } from './dados'

/** JubiLEU: opening with Instagram and Cheers, and the ranking of the champions on record. */
export default function PaginaJubileu() {
    const texto = paginasEventos.jubileu
    return (
        <>
            <CabecalhoEvento nome="JubiLEU" logo="/eventos/jubileu.webp" campea="jubileu" />
            <CorpoEvento>
                <AberturaEvento texto={texto}>
                    <p className="m-0 mt-6 flex flex-wrap items-center gap-x-6 gap-y-2">
                        <a href={`https://www.instagram.com/${eventosJson.jubileu.instagram}/`} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-(--tap-min) items-center gap-2 font-semibold underline underline-offset-4 hover:text-[#C10000]">
                            <IconBrandInstagram size={22} stroke={1.5} aria-hidden="true" />@{eventosJson.jubileu.instagram}<span className="sr-only"> (abre em nova aba)</span>
                        </a>
                        <a href="https://cheers.com.br/pagina/jubileu~1813" target="_blank" rel="noopener noreferrer" className="inline-flex min-h-(--tap-min) items-center gap-2 font-semibold underline underline-offset-4 hover:text-[#C10000]">
                            <IconShoppingBag size={22} stroke={1.5} aria-hidden="true" />JubiLEU na Cheers<span className="sr-only"> (abre em nova aba)</span>
                        </a>
                    </p>
                </AberturaEvento>
                <FaixaDeCor cor="bege">
                    <Secao titulo="Ranking das atléticas" id="ranking">
                        <RankingAtleticas evento="jubileu" />
                        <p className="m-0 mt-6 text-leu-gray-700">O arquivo da LEU ainda não tem as campeãs das outras edições.</p>
                    </Secao>
                </FaixaDeCor>
                <OutrosEventos atual="jubileu" />
                <RodapeFonte fontes={texto.fontes} />
            </CorpoEvento>
        </>
    )
}
