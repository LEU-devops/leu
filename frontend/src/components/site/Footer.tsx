import { Link } from 'react-router-dom'
import { menuEventos, menuInstitucional } from '../../config/navegacao'
import { textos } from '../../content/textos'
import { cx } from '../../lib/cx'
import { IconeCheers, IconeInstagram, IconeLinkedin, IconeMapa, IconeSetaDiagonal } from '../ui'

const titulo = 'num m-0 mb-4 text-label font-bold tracking-label text-leu-gray-400 uppercase'
const texto = 'm-0 text-[15px] leading-[1.6] not-italic text-leu-gray-400'
const lista = 'm-0 list-none p-0'
const link = 'inline-flex min-h-(--tap-min) items-center gap-2 text-[15px] text-leu-paper underline-offset-4 hover:underline'

/** Social links: big line icons with no frame, lifting and turning red on hover. */
function Redes() {
    const { redes } = textos.liga
    const itens = [
        { nome: 'Instagram', href: redes.instagram, icone: <IconeInstagram tamanho={34} /> },
        { nome: 'LinkedIn', href: redes.linkedin, icone: <IconeLinkedin tamanho={34} /> },
        { nome: 'Cheers', href: redes.cheers, icone: <IconeCheers tamanho={34} /> },
    ]
    return (
        <ul className="m-0 flex list-none items-center gap-7 p-0" aria-label="Redes da LEU">
            {itens.map((r) => (
                <li key={r.nome}>
                    <a
                        href={r.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        title={r.nome}
                        className="inline-flex size-12 items-center justify-center text-leu-paper transition-[color,transform] duration-300 ease-elastico hover:-translate-y-1 hover:text-leu-red-on-dark"
                    >
                        {r.icone}
                        <span className="sr-only">{r.nome} da LEU (abre em nova aba)</span>
                    </a>
                </li>
            ))}
        </ul>
    )
}

/** Black footer: brand and social row, a rule, then address, Institucional, Eventos and legal columns. */
export default function Footer() {
    const { razaoSocial, cnpj, endereco, enderecoBusca } = textos.liga
    // Google Maps URL (api=1 is required): opens the place search in the app on phones.
    const mapa = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(enderecoBusca)}`

    return (
        <footer className={'on-dark border-t border-leu-graphite bg-leu-black pt-16 text-leu-paper leu-md:pt-20'}>
            <div className="container-site flex flex-col gap-10 pb-12 leu-md:flex-row leu-md:items-center leu-md:justify-between">
                <div className="flex items-center gap-5">
                    <img src="/LEU/branco_transparente.png" alt="" width={72} height={72} className="size-[72px] shrink-0" />
                    <div>
                        <p className="m-0 font-display text-[28px] leading-none">{textos.liga.nome}</p>
                        <p className={cx(texto, 'mt-2 max-w-[38ch]')}>{razaoSocial}</p>
                    </div>
                </div>
                <div>
                    <p className={cx(titulo, 'mb-2 leu-md:text-right')}>Siga a LEU</p>
                    <Redes />
                </div>
            </div>

            <div className="container-site">
                <div className={'grid grid-cols-1 gap-10 border-t border-leu-graphite pt-12 pb-14 sm:grid-cols-2 leu-md:grid-cols-[2.3fr_1fr_1fr_1.2fr]'}>
                    <div>
                        <h2 className={titulo}>Endereço</h2>
                        <address className={texto}>
                            <a href={mapa} target="_blank" rel="noopener noreferrer" className="group inline-flex items-start gap-3 text-leu-paper underline-offset-4 hover:underline" title="Ver no Google Maps">
                                <span className="mt-0.5 shrink-0 text-leu-red-on-dark"><IconeMapa /></span>
                                <span className="text-[15px] leading-[1.6]">
                                    {endereco.map((linha) => <span key={linha} className="block">{linha}</span>)}
                                    <span className="mt-2 inline-flex items-center gap-1.5 text-sm font-semibold text-leu-red-on-dark">Ver no Google Maps <IconeSetaDiagonal /></span>
                                    <span className="sr-only"> (abre em nova aba)</span>
                                </span>
                            </a>
                        </address>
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
                        <h2 className={titulo}>Dados da liga</h2>
                        <p className={cx(texto, 'num')}>CNPJ</p>
                        <p className="num m-0 mb-4 text-xl font-bold">{cnpj}</p>
                        <Link to="/social#comissao" className={cx(link, 'font-bold text-leu-red-on-dark')}>Comissão Acolhedora</Link>
                    </div>
                </div>
            </div>

            <div className={'container-site border-t border-leu-graphite py-6 text-caption text-leu-gray-400 [&_p]:m-0'}>
                <p>{textos.liga.lema} · {textos.liga.estatuto}</p>
            </div>
        </footer>
    )
}
