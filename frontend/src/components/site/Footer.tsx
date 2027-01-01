import { Link } from 'react-router-dom'
import { menuEventos, menuInstitucional } from '../../config/navegacao'
import { textos } from '../../content/textos'
import { enderecoDoJogo } from '../../pages/site/leu/botao/desafio'
import { textosJogo } from '../../pages/site/leu/botao/textos'
import { IconeCheers, IconeInstagram, IconeLinkedin, IconeMapa } from '../ui'
import { BotaoSimbolo } from './patada/SimboloLeu'

/** Year of the copyright: 2027 since the end of 2026, as the LEU asked, and then the current one. */
const ano = Math.max(2027, new Date().getFullYear())

/**
 * One grid for the whole footer: brand, the two columns of pages, address and, from 1200px, the networks. Each column is as wide as its
 * text and what is left is shared equally between them, so a longer name never runs over the next column. The last line follows the same columns.
 */
const grade = 'grid gap-y-6 md:grid-cols-[repeat(4,auto)] md:justify-between md:gap-x-6 leu-lg:grid-cols-[repeat(5,auto)]'
const link = 'inline-flex min-h-(--tap-min) pointer-coarse:min-w-(--tap-min) items-center gap-2 whitespace-nowrap text-lg max-[374px]:text-base font-semibold text-leu-paper underline-offset-4 hover:underline pointer-fine:min-h-9'
const linkMenor = 'flex min-h-(--tap-min) items-center text-[13px] text-leu-paper underline-offset-4 hover:underline pointer-fine:min-h-6'
/** From 768px each line of the identification is as tall as the policy beside it, with a mouse or on touch. */
const linhaMenor = 'block md:flex md:min-h-(--tap-min) md:items-center md:gap-x-[0.5ch] md:pointer-fine:min-h-6'

/** Social links: line icons with no frame, lifting and turning red on hover. */
function Redes() {
    const { redes } = textos.liga
    const itens = [
        { nome: 'Instagram', href: redes.instagram, icone: <IconeInstagram tamanho={34} /> },
        { nome: 'LinkedIn', href: redes.linkedin, icone: <IconeLinkedin tamanho={34} /> },
        { nome: 'Cheers', href: redes.cheers, icone: <IconeCheers tamanho={34} /> },
    ]
    return (
        <ul className="m-0 -ml-[7px] flex list-none items-center gap-4 p-0 leu-lg:-mr-[7px] leu-lg:self-center" aria-label="Redes da LEU">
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

/** Black footer: brand, pages, address and social links, then a small last line with the policies and the identification of the league. */
export default function Footer() {
    const { nome, razaoSocial, cnpj, endereco, andar, cidade, cep } = textos.liga
    const [rua, predio, bairro] = endereco.split(', ')
    // Google Maps URL (api=1 is required): opens the place search in the app on phones.
    const mapa = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${endereco}, ${cidade}, ${cep}`)}`

    return (
        <footer data-cor-menu className="on-dark border-t border-leu-graphite bg-leu-black text-leu-paper">
            <div className={`container-site pt-10 md:pt-14 ${grade}`}>
                {/* As tall as the four rows of pages beside it, so that both have the same middle. On an upright tablet the name goes under the symbol. */}
                <div className="flex items-center gap-4 self-start md:h-[calc(4*var(--tap-min))] md:max-leu-md:flex-col md:max-leu-md:justify-center md:max-leu-md:gap-3 leu-md:gap-5 md:pointer-fine:h-36">
                    <BotaoSimbolo cor="branco" className="size-16 shrink-0 md:size-20 leu-md:size-24" />
                    <p className="m-0 font-display text-[40px] leading-none font-extrabold leu-md:text-5xl">{nome}</p>
                </div>

                <nav aria-label="Páginas do site" className="md:col-span-2 md:grid md:grid-cols-subgrid md:content-start">
                    <ul className="m-0 grid list-none grid-flow-col grid-rows-4 p-0 max-md:grid-cols-2 md:col-span-2 md:grid-cols-subgrid">
                        {[...menuInstitucional, ...menuEventos].map((i) => <li key={i.para}><Link to={i.para} className={link}>{i.rotulo}</Link></li>)}
                        <li><Link to={enderecoDoJogo} className={link}>{textosJogo.titulo}</Link></li>
                    </ul>
                </nav>

                {/* The address stays between the pages and the networks: over them, or beside them where the four fit in a row. Its first and last lines are on the ones of the pages. */}
                <div className="flex flex-col items-start gap-y-5 leu-lg:contents">
                    <address className="text-[15px] leading-6 text-leu-gray-400 not-italic md:text-sm md:leading-6 leu-md:text-[15px]">
                        <p className="m-0 flex min-h-9 items-center text-lg font-semibold text-leu-paper md:min-h-(--tap-min) md:pointer-fine:min-h-9">Conheça nossa sede</p>
                        {rua}
                        <br />
                        <span className="whitespace-nowrap">{predio}, {andar}<span className="max-leu-lg:hidden">,</span></span>{' '}
                        <br className="leu-lg:hidden" />
                        <span className="whitespace-nowrap">{bairro}</span>
                        <br />
                        {cidade}, CEP {cep}
                        <br />
                        <a href={mapa} target="_blank" rel="noopener noreferrer" className={`${link} text-base`}>
                            Ver no Maps
                            <span className="shrink-0 text-leu-red-on-dark"><IconeMapa /></span>
                            <span className="sr-only"> (abre o Google Maps em nova aba)</span>
                        </a>
                    </address>
                    <Redes />
                </div>

                <div className="grid gap-y-3 border-t border-white/15 pt-4 pb-[max(1.5rem,env(safe-area-inset-bottom))] md:col-span-full md:mt-6 md:grid-cols-subgrid md:pt-6">
                    <ul className="m-0 list-none p-0 max-md:grid max-md:grid-cols-2" aria-label="Políticas">
                        <li><Link to="/privacidade" className={linkMenor}>Política de privacidade</Link></li>
                        <li><Link to="/cookies" className={linkMenor}>Política de cookies</Link></li>
                    </ul>
                    <p className="m-0 max-w-none text-[13px] leading-[1.7] text-leu-gray-400 md:col-start-2 md:-col-end-1">
                        <span className={`${linhaMenor} text-balance`}>{razaoSocial.replace(' –', '\u00a0–')}.</span>{' '}
                        <span className={linhaMenor}><span className="max-md:block">CNPJ {cnpj}.</span> <span className="max-md:block">© {ano} {nome}. Todos os direitos reservados.</span></span>
                    </p>
                </div>
            </div>
        </footer>
    )
}
