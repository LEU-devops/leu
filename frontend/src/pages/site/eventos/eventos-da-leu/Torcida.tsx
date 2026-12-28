import { Link } from 'react-router-dom'
import EscudoAtletica from '../../../../components/site/EscudoAtletica'
import TextoLongo from '../../../../components/site/TextoLongo'
import { idDaAtletica, torcidaDoEvento } from '../../../../data/historicoCampeoes'
import { paginasEventos } from '../../../../data/paginasEventos'
import { useAsync } from '../../../../hooks/useAsync'
import { cx } from '../../../../lib/cx'
import { listarAtleticas } from '../../../../services/leu'
import TrofeuDaLeu, { DesenhosDaLeu } from '../../atleticas/TrofeuDaLeu'
import Apelido from '../Apelido'
import { escudoReage } from '../componentes'
import { escudoDe } from '../campeonatosDaLeu'
import Secao from './Secao'

/** The trophy, what it awards and who won it, newest first, the year as plain text. */
export default function Torcida({ evento }: { evento: 'copa-bixe' | 'copa-eng' }) {
    const atleticas = useAsync(listarAtleticas, [])
    const vencedoras = torcidaDoEvento(evento)
    return (
        <Secao id="torcida" titulo="Troféu Torcida" principal>
            <div className="grid gap-x-16 gap-y-8 sm:grid-cols-[auto_minmax(0,1fr)] sm:items-center leu-md:mt-4 leu-md:gap-x-20">
                <div aria-hidden="true" className="group/trofeu w-fit [--alto:200px] leu-md:[--alto:380px]">
                    <DesenhosDaLeu />
                    <TrofeuDaLeu premio="torcida" luz={{ className: 'luz-trofeu' }} />
                </div>
                <div className="grid gap-10 leu-md:gap-12">
                    <TextoLongo className="max-w-[65ch] text-[17px] leading-[1.6] sm:text-lg">{paginasEventos[evento].trofeuTorcida}</TextoLongo>
                    <ol className={cx('m-0 grid list-none gap-x-6 gap-y-8 p-0', vencedoras.length > 4 ? 'grid-cols-3 leu-md:grid-cols-5' : 'grid-cols-2 min-[390px]:grid-cols-4')}>
                        {vencedoras.map(({ ano, atletica }) => {
                            const id = idDaAtletica(atletica)
                            return (
                                <li key={ano}>
                                    <Link to={`/atleticas/${id}`} className="group flex flex-col items-start text-leu-black">
                                        <EscudoAtletica atletica={escudoDe(id, atleticas.dados)} semMoldura decorativo className={cx('[--tamanho:clamp(60px,18vw,88px)] leu-md:[--tamanho:104px]', escudoReage)} />
                                        <span className="condensada mt-4 text-[24px] leading-none"><Apelido id={id} /></span>
                                        <span className="num mt-1.5 text-lg leading-none text-leu-gray-700">{ano}</span>
                                    </Link>
                                </li>
                            )
                        })}
                    </ol>
                </div>
            </div>
        </Secao>
    )
}
