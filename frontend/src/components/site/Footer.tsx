import { Link } from 'react-router-dom'
import { menuEventos, menuInstitucional } from '../../config/navegacao'
import { textos } from '../../content/textos'
import { cx } from '../../lib/cx'
import { IconeCheers, IconeInstagram, IconeLinkedin, IconeMapa } from '../ui'

const titulo = 'm-0 mb-3 font-body text-[15px] leading-[1.3] font-bold text-leu-gray-400'
const texto = 'm-0 text-base leading-[1.6] not-italic text-leu-gray-400'
const link = 'inline-flex min-h-(--tap-min) items-center gap-2 text-base text-leu-paper underline-offset-4 hover:underline'

/** Social links: big line icons with no frame, lifting and turning red on hover. */
function Redes() {
    const { redes } = textos.liga
    const itens = [
        { nome: 'Instagram', href: redes.instagram, icone: <IconeInstagram tamanho={34} /> },
        { nome: 'LinkedIn', href: redes.linkedin, icone: <IconeLinkedin tamanho={34} /> },
        { nome: 'Cheers', href: redes.cheers, icone: <IconeCheers tamanho={34} /> },
    ]
    return (
        <ul className="m-0 -ml-2 flex list-none items-center gap-5 p-0 md:mr-0 md:ml-0 md:gap-7" aria-label="Redes da LEU">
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

/** Black footer: brand and social row, then address, navigation and league data, and a copyright line. */
export default function Footer() {
    const { razaoSocial, cnpj, endereco, enderecoBusca } = textos.liga
    // Google Maps URL (api=1 is required): opens the place search in the app on phones.
    const mapa = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(enderecoBusca)}`

    return (
        <footer className="rodape-parallax on-dark border-t border-leu-graphite bg-leu-black text-leu-paper">
            {/* One wrapper with everything, top space included: it is what moves in the parallax (styles/base.css). */}
            <div className="pt-12 leu-md:pt-16">
                <div className="container-site flex flex-col gap-8 pb-10 md:flex-row md:items-center md:justify-between">
                    <div className="flex items-center gap-5">
                        <img src="/LEU/branco_transparente.webp" alt="" width={72} height={72} className="size-[72px] shrink-0" />
                        <div>
                            <p className="m-0 font-display text-[28px] font-extrabold leading-none">{textos.liga.nome}</p>
                            <p className={cx(texto, 'mt-2 max-w-[38ch]')}>{razaoSocial}</p>
                        </div>
                    </div>
                    <div>
                        <p className={cx(titulo, 'md:text-right')}>Siga a LEU</p>
                        <Redes />
                    </div>
                </div>

                <div className="container-site">
                    {/* On phones each block has a line of its own: the names of the menu need the whole width. */}
                    <div className="grid gap-x-8 gap-y-8 border-t border-white/10 pt-10 pb-8 md:grid-cols-3">
                        <div>
                            <h2 className={titulo}>Endereço</h2>
                            <address className={texto}>
                                <a href={mapa} target="_blank" rel="noopener noreferrer" className="group inline-flex items-start gap-3 text-leu-paper underline-offset-4 hover:underline" title="Ver no Google Maps">
                                    <span className="mt-0.5 shrink-0 text-leu-red-on-dark"><IconeMapa /></span>
                                    <span className="text-base leading-[1.6]">
                                        {endereco.map((linha) => <span key={linha} className="block">{linha}</span>)}
                                        <span className="mt-2 inline-flex items-center gap-1.5 text-sm font-semibold text-leu-red-on-dark">Ver no Google Maps</span>
                                        <span className="sr-only"> (abre em nova aba)</span>
                                    </span>
                                </a>
                            </address>
                        </div>

                        <nav aria-labelledby="rodape-navegacao">
                            <h2 id="rodape-navegacao" className={titulo}>Navegação</h2>
                            <ul className="m-0 grid list-none grid-flow-col grid-rows-4 gap-x-6 p-0 pointer-coarse:[&_a]:min-w-(--tap-min) pointer-fine:gap-y-3 pointer-fine:[&_a]:min-h-0">
                                {[...menuInstitucional, ...menuEventos].map((i) => <li key={i.para}><Link to={i.para} className={link}>{i.rotulo}</Link></li>)}
                            </ul>
                        </nav>

                        <div>
                            <h2 className={titulo}>Dados da liga</h2>
                            <p className={cx(texto, 'num')}>CNPJ</p>
                            <p className="num m-0 text-lg font-bold">{cnpj}</p>
                            <a href="https://cheers.com.br/pagina/leu-liga-das-engenharias-da-unicamp~101" target="_blank" rel="noopener noreferrer" className={cx(link, 'mt-3 inline-flex')}>
                                LEU na Cheers<span className="sr-only"> (abre em nova aba)</span>
                            </a>
                        </div>
                    </div>

                    <p className="m-0 max-w-none border-t border-white/10 pt-6 pb-[max(2rem,env(safe-area-inset-bottom))] text-sm text-leu-gray-400">© {new Date().getFullYear()} LEU – Liga das Engenharias da Unicamp</p>
                </div>
            </div>
        </footer>
    )
}
