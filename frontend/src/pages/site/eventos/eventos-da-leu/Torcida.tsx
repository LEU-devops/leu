import { Link } from 'react-router-dom'
import EscudoAtletica from '../../../../components/site/EscudoAtletica'
import TextoLongo from '../../../../components/site/TextoLongo'
import { torcidaDoEvento } from '../../../../data/historicoCampeoes'
import { paginasEventos } from '../../../../data/paginasEventos'
import { useAsync } from '../../../../hooks/useAsync'
import { cx } from '../../../../lib/cx'
import { listarAtleticas } from '../../../../services/leu'
import { escudoReage } from '../componentes'
import { escudoDe, nomeDaAtletica, siglaNasCopas } from '../dados'
import Secao from './Secao'

/** What it awards on the left and who won it on the right, newest first, the year as plain text. */
export default function Torcida({ evento }: { evento: 'copa-bixe' | 'copa-eng' }) {
    const atleticas = useAsync(listarAtleticas, [])
    return (
        <Secao id="torcida" titulo="Troféu Torcida" principal>
            <div className="grid gap-10 leu-md:mt-4 leu-md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] leu-md:gap-16">
                <div><TextoLongo className="max-w-[52ch] text-[17px] leading-[1.6] sm:text-lg">{paginasEventos[evento].trofeuTorcida}</TextoLongo></div>
                <ol className="m-0 grid list-none grid-cols-2 gap-x-6 gap-y-8 p-0 sm:grid-cols-4">
                    {torcidaDoEvento(evento).map(({ ano, atletica }) => {
                        const id = nomeDaAtletica(atletica)
                        return (
                            <li key={ano}>
                                <Link to={`/atleticas/${id}`} className="group flex flex-col items-start text-leu-black">
                                    <EscudoAtletica atletica={escudoDe(id, atleticas.dados)} semMoldura decorativo className={cx('[--tamanho:88px] leu-md:[--tamanho:104px]', escudoReage)} />
                                    <span className="condensada mt-4 text-[24px] leading-none">{siglaNasCopas(id)}</span>
                                    <span className="num mt-1.5 text-lg leading-none text-leu-gray-700">{ano}</span>
                                </Link>
                            </li>
                        )
                    })}
                </ol>
            </div>
        </Secao>
    )
}
