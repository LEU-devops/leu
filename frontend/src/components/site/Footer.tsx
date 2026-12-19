import { Link } from 'react-router-dom'
import { menuEventos, menuInstitucional } from '../../config/navegacao'
import { textos } from '../../content/textos'
import { useAsync } from '../../hooks/useAsync'
import { obterContatos } from '../../services/leu'
import { cx } from '../../lib/cx'
import { IconeInstagram } from '../ui'

const titulo = 'm-0 mb-4 font-body text-label font-bold tracking-label text-leu-gray-400 uppercase'
const texto = 'm-0 text-sm leading-[1.6] not-italic text-leu-gray-400'
const lista = 'm-0 list-none p-0'
const link = 'inline-flex min-h-(--tap-min) items-center gap-2 text-[15px] text-white underline-offset-4 hover:underline'

/** Black footer, 4 columns: LEU + address, Institucional, Eventos, Contato. */
export default function Footer() {
    const contatos = useAsync(obterContatos, [])
    // Address and Instagram come from the backend; while loading, the fixed copy is shown.
    const endereco = contatos.dados?.endereco ?? textos.liga.endereco
    const instagram = contatos.dados?.instagram ?? textos.liga.instagram

    return (
        <footer className={'on-dark bg-leu-black pt-16 text-white'}>
            <div className={'container-site grid grid-cols-1 gap-10 pb-12 sm:grid-cols-2 leu-md:grid-cols-[1.4fr_1fr_1fr_1.2fr]'}>
                <div>
                    <p className="m-0 mb-3 font-display text-[28px] leading-none">{textos.liga.nome}</p>
                    <p className={texto}>{textos.liga.nomeCompleto}</p>
                    <address className={texto}>{endereco}</address>
                </div>

                <nav aria-labelledby="rodape-institucional">
                    <h2 id="rodape-institucional" className={titulo}>Institucional</h2>
                    <ul className={lista}>
                        {menuInstitucional.map((i) => <li key={i.para}><Link to={i.para} className={link}>{i.rotulo}</Link></li>)}
                    </ul>
                </nav>

                <nav aria-labelledby="rodape-eventos">
                    <h2 id="rodape-eventos" className={titulo}>Eventos</h2>
                    <ul className={lista}>
                        {menuEventos.map((i) => <li key={i.para}><Link to={i.para} className={link}>{i.rotulo}</Link></li>)}
                    </ul>
                </nav>

                <div>
                    <h2 className={titulo}>Contato</h2>
                    <ul className={lista}>
                        <li>
                            <a href={`https://www.instagram.com/${instagram}/`} className={link} target="_blank" rel="noopener noreferrer">
                                <IconeInstagram />@{instagram}
                                <span className="sr-only"> (abre em nova aba)</span>
                            </a>
                        </li>
                        <li><Link to="/#quem-faz" className={link}>Fale com cada diretoria</Link></li>
                        <li><Link to="/social#comissao" className={cx(link, 'font-bold text-leu-red-on-dark')}>Comissão Acolhedora</Link></li>
                    </ul>
                </div>
            </div>
            <div className={'container-site border-t border-leu-graphite py-6 text-caption text-leu-gray-400 [&_p]:m-0'}>
                <p>{textos.liga.lema} · {textos.liga.estatuto}</p>
            </div>
        </footer>
    )
}
