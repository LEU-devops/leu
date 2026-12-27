import { Link } from 'react-router-dom'
import { menuEventos, menuInstitucional } from '../../config/navegacao'
import { textos } from '../../content/textos'
import { IconeCheers, IconeInstagram, IconeLinkedin, IconeMapa } from '../ui'

/** Same two columns in both rows of the footer, so that the pages and the identification start on the same line. */
const colunas = 'grid md:grid-cols-[minmax(0,1fr)_minmax(0,2.4fr)] md:gap-x-8 leu-md:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]'
const link = 'inline-flex min-h-(--tap-min) pointer-coarse:min-w-(--tap-min) items-center gap-2 whitespace-nowrap text-lg font-semibold text-leu-paper underline-offset-4 hover:underline pointer-fine:min-h-9'
const linkMenor = 'flex min-h-(--tap-min) items-center text-[13px] text-leu-paper underline-offset-4 hover:underline pointer-fine:min-h-6'

/** Social links: line icons with no frame, lifting and turning red on hover. */
function Redes() {
    const { redes } = textos.liga
    const itens = [
        { nome: 'Instagram', href: redes.instagram, icone: <IconeInstagram tamanho={34} /> },
        { nome: 'LinkedIn', href: redes.linkedin, icone: <IconeLinkedin tamanho={34} /> },
        { nome: 'Cheers', href: redes.cheers, icone: <IconeCheers tamanho={34} /> },
    ]
    return (
        <ul className="m-0 -ml-[7px] flex list-none items-center gap-4 p-0 md:ml-0 md:-mr-[7px]" aria-label="Redes da LEU">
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

/** Black footer: brand, pages and social links, then a small last line with the policies and the identification of the league. */
export default function Footer() {
    const { nome, razaoSocial, cnpj, endereco, cidade, cep } = textos.liga
    // Google Maps URL (api=1 is required): opens the place search in the app on phones.
    const mapa = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${endereco}, ${cidade}, ${cep}`)}`

    return (
        <footer className="on-dark border-t border-leu-graphite bg-leu-black text-leu-paper">
            <div className="container-site">
                <div className={`${colunas} gap-y-7 pt-10 pb-7 md:pt-14 md:pb-12`}>
                    <div className="flex items-center gap-4 md:gap-5">
                        <img src="/LEU/branco_transparente.webp" alt="" width={112} height={112} loading="lazy" className="size-16 shrink-0 md:size-24 leu-md:size-28" />
                        <p className="m-0 font-display text-[40px] leading-none font-extrabold md:text-5xl leu-md:text-[56px]">{nome}</p>
                    </div>

                    <div className="flex flex-col gap-y-5 md:flex-row md:justify-between md:gap-x-8">
                        <nav aria-label="Páginas do site">
                            {/* The map link closes the second column, after "Contato". */}
                            <ul className="m-0 grid list-none grid-flow-col grid-rows-4 justify-start gap-x-[clamp(1rem,calc(100vw-298px),3.5rem)] p-0 leu-md:gap-x-20">
                                {[...menuInstitucional, ...menuEventos].map((i) => <li key={i.para}><Link to={i.para} className={link}>{i.rotulo}</Link></li>)}
                                <li>
                                    <a href={mapa} target="_blank" rel="noopener noreferrer" title="Ver no Google Maps" className={link}>
                                        Como chegar
                                        <span className="shrink-0 text-leu-red-on-dark"><IconeMapa /></span>
                                        <span className="sr-only"> (abre o Google Maps em nova aba)</span>
                                    </a>
                                </li>
                            </ul>
                        </nav>
                        <Redes />
                    </div>
                </div>

                <div className={`${colunas} gap-y-2 border-t border-white/15 pt-4 pb-[max(1.75rem,env(safe-area-inset-bottom))] md:pt-6`}>
                    <ul className="m-0 flex list-none flex-wrap gap-x-6 p-0 md:-mt-px md:flex-col" aria-label="Políticas">
                        <li><Link to="/privacidade" className={linkMenor}>Política de privacidade</Link></li>
                        <li><Link to="/cookies" className={linkMenor}>Política de cookies</Link></li>
                    </ul>
                    <p className="m-0 max-w-[92ch] text-[13px] leading-[1.7] text-pretty text-leu-gray-400">
                        © {new Date().getFullYear()} {nome}. Todos os direitos reservados. {razaoSocial.replace(' –', '\u00a0–')}. <span className="whitespace-nowrap">CNPJ {cnpj}.</span> {endereco}, <span className="whitespace-nowrap">{cidade}, CEP {cep}.</span>
                    </p>
                </div>
            </div>
        </footer>
    )
}
