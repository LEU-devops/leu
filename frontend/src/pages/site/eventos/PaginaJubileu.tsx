import { IconBrandInstagram, IconShoppingBag } from '@tabler/icons-react'
import { Link } from 'react-router-dom'
import { edicoesDoEvento } from '../../../data/historicoCampeoes'
import { CabecalhoEvento, ComoFunciona, CorpoEvento, RodapeFonte, Secao } from './componentes'
import { eventosJson, nomeDaAtletica } from './dados'

/** JubiLEU: how it works, Instagram and the podiums on record. */
export default function PaginaJubileu() {
    const edicoes = edicoesDoEvento('jubileu')
    return (
        <>
            <CabecalhoEvento nome="JubiLEU" logo="/eventos/jubileu.webp" campea="jubileu" />
            <CorpoEvento>
                <ComoFunciona texto={eventosJson.jubileu.comoFunciona}>
                    <p className="m-0 mt-5 flex flex-wrap items-center gap-x-6 gap-y-2">
                        <a href={`https://www.instagram.com/${eventosJson.jubileu.instagram}/`} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-(--tap-min) items-center gap-2 font-semibold underline underline-offset-4 hover:text-[#C10000]">
                            <IconBrandInstagram size={22} stroke={1.5} aria-hidden="true" />@{eventosJson.jubileu.instagram}<span className="sr-only"> (abre em nova aba)</span>
                        </a>
                        <a href="https://cheers.com.br/pagina/jubileu~1813" target="_blank" rel="noopener noreferrer" className="inline-flex min-h-(--tap-min) items-center gap-2 font-semibold underline underline-offset-4 hover:text-[#C10000]">
                            <IconShoppingBag size={22} stroke={1.5} aria-hidden="true" />JubiLEU na Cheers<span className="sr-only"> (abre em nova aba)</span>
                        </a>
                    </p>
                </ComoFunciona>
                <Secao titulo="Pódios registrados" id="podios">
                    <div className="grid gap-5">
                        {edicoes.map((e) => (
                            <div key={e.ano} title={e.fonte}>
                                <p className="num m-0 mb-1 font-semibold">{e.ano}</p>
                                <ol className="m-0 grid list-none gap-0.5 p-0">
                                    {e.podio.map((codigo, i) => (
                                        <li key={codigo}>
                                            <span className="num mr-2 text-[#4D483F]">{i + 1}º</span>
                                            <Link to={`/atleticas/${nomeDaAtletica(codigo)}`} className="font-semibold hover:text-[#C10000] hover:underline">{nomeDaAtletica(codigo)}</Link>
                                        </li>
                                    ))}
                                </ol>
                            </div>
                        ))}
                    </div>
                    <p className="m-0 mt-6 text-sm text-[#4D483F]">Pódios das demais edições ainda não constam no arquivo da LEU.</p>
                </Secao>
                <RodapeFonte />
            </CorpoEvento>
        </>
    )
}
