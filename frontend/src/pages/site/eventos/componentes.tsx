import { IconArrowLeft } from '@tabler/icons-react'
import { Fragment, useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import EscudoAtletica from '../../../components/site/EscudoAtletica'
import Secao from '../../../components/site/Secao'
import { corpoPagina } from '../../../components/site/estilosPagina'
import { escudosMonocromaticos } from '../../../data/atleticas'
import { edicoesDoEvento, nomeEvento, rankingDeTitulos, torcidaDoEvento, type Evento } from '../../../data/historicoCampeoes'
import type { TextoEvento } from '../../../data/paginasEventos'
import { useAsync } from '../../../hooks/useAsync'
import { cx } from '../../../lib/cx'
import { ehTitulo } from '../../../lib/conquistas'
import { listarAtleticas } from '../../../services/leu'
import { campeaAtualDe, escudoDe, FONTE_PAGINA, listarItensEventos, nomeDaAtletica, type EventoComCampea } from './dados'
import ComNegrito from './ComNegrito'
import FaixaModalidades from './FaixaModalidades'

/** Logo of an event (public/eventos/<slug>.webp), square corners, sized by className; renders nothing when the file is missing. */
export function LogoEvento({ src, className }: { src?: string; className?: string }) {
    const [falhou, setFalhou] = useState(false)
    if (!src || falhou) return null
    return <img src={src} alt="" width={160} height={160} decoding="async" className={cx('block shrink-0 object-contain', className)} onError={() => setFalhou(true)} />
}

/** Current champion of an event, on the black top: shield (a one-colour one is drawn in white, which reads on black), sigla and year. Links to the atlética. */
function CampeaAtual({ evento }: { evento: EventoComCampea }) {
    const atleticas = useAsync(listarAtleticas, [])
    const campea = campeaAtualDe(evento)
    if (!campea) return null
    return (
        <Link to={`/atleticas/${campea.id}`} className="group flex items-center gap-5 text-leu-paper">
            <EscudoAtletica atletica={escudoDe(campea.id, atleticas.dados)} semMoldura decorativo className={cx('[--tamanho:72px] leu-md:[--tamanho:104px]', escudosMonocromaticos.has(campea.id) && 'brightness-0 invert')} />
            <span className="min-w-0">
                <span className="block text-base text-leu-gray-400">Atual campeã</span>
                <span className="num mt-1 block text-[36px] leading-none font-extrabold group-hover:underline group-hover:underline-offset-4 leu-md:text-[44px]">{campea.id}</span>
                <span className="mt-1 block text-sm text-leu-gray-400">Edição <span className="num">{campea.ano}</span></span>
            </span>
        </Link>
    )
}

/** Titles of the LEU in a competition, in the place where the LEU events show the current champion. */
function TitulosDaLeu({ total, ultimo }: { total: number; ultimo: number }) {
    return (
        <p className="m-0">
            <span className="flex items-baseline gap-3"><span className="num text-[64px] leading-[0.9] font-extrabold leu-md:text-[88px]">{total}</span><span className="num text-[24px] leading-none font-extrabold leu-md:text-[28px]">{total === 1 ? 'título da LEU' : 'títulos da LEU'}</span></span>
            <span className="mt-2 block text-sm text-leu-gray-400">O mais recente em <span className="num">{ultimo}</span></span>
        </p>
    )
}

/**
 * Black top of an event page: back link (same icon as the team and atlética pages), logo, the name in the
 * h1 size and optional organiser; Copa Eng, Copa Bixe and JubiLEU also show the current champion.
 */
export function CabecalhoEvento({ nome, logo, organizacao, campea, titulos }: { nome: string; logo?: string; organizacao?: string; campea?: EventoComCampea; titulos?: { total: number; ultimo: number } }) {
    return (
        <header data-capa className="on-dark bg-leu-black text-leu-paper">
            <div className="container-site pt-[calc(var(--header-h)+24px)]">
                <Link to="/eventos" className="inline-flex min-h-(--tap-min) items-center gap-2 font-semibold text-leu-paper hover:underline hover:underline-offset-4">
                    <IconArrowLeft size={20} stroke={1.5} aria-hidden="true" /> Voltar para os eventos
                </Link>
            </div>
            <div className="container-site grid gap-10 pt-6 pb-12 leu-md:grid-cols-[minmax(0,1fr)_auto] leu-md:items-end leu-md:gap-14 leu-md:pt-10 leu-md:pb-16">
                <div className="flex min-w-0 flex-col items-start gap-6 sm:flex-row sm:items-center sm:gap-8">
                    {/* The files with their own background (JubiLEU on black, NDU on white) blend into the black top. */}
                    <LogoEvento src={logo} className={cx('size-24 leu-md:size-[140px]', logo?.includes('jubileu') && 'mix-blend-lighten', logo?.includes('ndu') && 'brightness-200 grayscale invert mix-blend-lighten')} />
                    <div className="min-w-0">
                        <h1 className="m-0">{nome}</h1>
                        {organizacao && <p className="m-0 mt-4 text-lg text-leu-gray-400">{organizacao}</p>}
                    </div>
                </div>
                {campea && <CampeaAtual evento={campea} />}
                {titulos && <TitulosDaLeu {...titulos} />}
            </div>
        </header>
    )
}

/** Body of an event page under the black top: full-width sections split by thin lines, like the team pages. */
export function CorpoEvento({ children }: { children: ReactNode }) {
    return <div className={corpoPagina}>{children}</div>
}

/** "Como funciona": the text of the event (comoFunciona in eventos.json). */
export function ComoFunciona({ texto, children }: { texto: string; children?: ReactNode }) {
    return (
        <Secao titulo="Como funciona" id="como-funciona">
            <p className="m-0 max-w-[72ch] text-lg leading-[1.6] text-pretty">{texto}</p>
            {children}
        </Secao>
    )
}

/** In the Copas the AAAFEE also represents Engenharia de Computação, so there it goes by AAAFEEC. The page and the shield are the same. */
function siglaNasCopas(id: string): string {
    return id === 'AAAFEE' ? 'AAAFEEC' : id
}

/** Atlética with its shield, linked to its page. */
function AtleticaComEscudo({ codigo, nasCopas, grande }: { codigo: string; nasCopas?: boolean; grande?: boolean }) {
    const atleticas = useAsync(listarAtleticas, [])
    const id = nomeDaAtletica(codigo)
    return (
        <Link to={`/atleticas/${id}`} className={cx('inline-flex min-h-(--tap-min) items-center gap-2 font-semibold hover:text-[#C10000] sm:gap-3', grande && 'num gap-4! text-[24px] leading-none font-extrabold leu-md:text-[28px]')}>
            <EscudoAtletica atletica={escudoDe(id, atleticas.dados)} semMoldura decorativo className={grande ? '[--tamanho:48px] leu-md:[--tamanho:56px]' : 'max-sm:hidden [--tamanho:32px]'} />
            {nasCopas ? siglaNasCopas(id) : id}
        </Link>
    )
}

/** "Copa E-ngenharia (online)": the line never breaks at the hyphen of the name. */
function NomeOnline({ evento }: { evento: Evento }) {
    return <>{nomeEvento[evento].split(' ').map((p) => <Fragment key={p}><span className="whitespace-nowrap">{p}</span> </Fragment>)}(online)</>
}

/**
 * Atléticas by number of titles, champions only: position, shield, the years it won and the total. A tie shares the
 * position, and the one with the latest title comes first. `online`: event held online in the place of this one (Copa
 * E-ngenharia); its champions enter in lines of their own, always with the name of the event before the years.
 */
export function RankingAtleticas({ evento, online }: { evento: Evento; online?: Evento }) {
    const linhas = [evento, ...(online ? [online] : [])]
        .flatMap((ev) => rankingDeTitulos(ev).map((r) => ({ ...r, evento: ev, anos: edicoesDoEvento(ev).filter((e) => e.podio[0] === r.codigo).map((e) => e.ano) })))
        .sort((a, b) => b.titulos - a.titulos || b.anos[0] - a.anos[0])
    return (
        <ol className="m-0 list-none p-0">
            {linhas.map((r) => (
                <li key={r.evento + r.codigo} className="grid grid-cols-[2.25rem_minmax(0,1fr)_auto] items-center gap-x-2 gap-y-2 border-b border-leu-gray-200 py-4 first:pt-0 sm:grid-cols-[3.5rem_minmax(0,1fr)_auto] leu-md:grid-cols-[3.5rem_14rem_minmax(0,1fr)_auto]">
                    <span className="num text-[24px] leading-none text-leu-gray-700 leu-md:text-[28px]">{linhas.findIndex((x) => x.titulos === r.titulos) + 1}º</span>
                    <AtleticaComEscudo codigo={r.codigo} nasCopas={evento !== 'jubileu'} grande />
                    <span className="text-leu-gray-700 max-leu-md:order-4 max-leu-md:col-span-2 max-leu-md:col-start-2">
                        {r.evento === online && <><strong className="text-leu-black"><NomeOnline evento={r.evento} /></strong>{' '}</>}
                        <span className="num">{r.anos.join(', ')}</span>
                    </span>
                    <span className="num text-[24px] leading-none font-extrabold text-[#C10000] leu-md:text-[28px]">{r.titulos === 1 ? '1 título' : `${r.titulos} títulos`}</span>
                </li>
            ))}
        </ol>
    )
}

/** Wall of shields of the Copas, one per year, newest first. Without an atlética the year keeps its place, empty. `online` writes the name of the event under it. */
function Mural({ itens }: { itens: { ano: number; codigo: string | null; online?: Evento }[] }) {
    const atleticas = useAsync(listarAtleticas, [])
    return (
        <ol className="m-0 grid list-none grid-cols-3 gap-x-3 gap-y-8 p-0 min-[430px]:grid-cols-4 sm:grid-cols-5 leu-md:grid-cols-7">
            {[...itens].sort((a, b) => b.ano - a.ano).map(({ ano, codigo, online }) => (
                <li key={ano}>
                    {codigo ? (
                        <Link to={`/atleticas/${nomeDaAtletica(codigo)}`} className="group flex flex-col items-start text-leu-black">
                            <EscudoAtletica atletica={escudoDe(nomeDaAtletica(codigo), atleticas.dados)} semMoldura decorativo className="[--tamanho:64px] transition-transform duration-200 group-hover:-translate-y-0.5 leu-md:[--tamanho:76px]" />
                            <span className="num mt-3 text-[22px] leading-none font-extrabold">{ano}</span>
                            <span className="mt-1 text-sm group-hover:underline group-hover:underline-offset-4">{siglaNasCopas(nomeDaAtletica(codigo))}</span>
                            {online && <strong className="mt-1 text-sm leading-tight"><NomeOnline evento={online} /></strong>}
                        </Link>
                    ) : (
                        <span className="flex flex-col items-start text-leu-gray-700">
                            <span className="h-16 leu-md:h-[76px]" aria-hidden="true" />
                            <span className="num mt-3 text-[22px] leading-none">{ano}</span>
                            <span className="mt-1 text-sm">Não teve</span>
                        </span>
                    )}
                </li>
            ))}
        </ol>
    )
}

/** Champion of every edition of a Copa. The years of the `online` event come with its name. */
export function CampeasPorAno({ evento, online, semEdicao }: { evento: 'copa-bixe' | 'copa-eng'; online?: Evento; semEdicao: { ano: number }[] }) {
    const edicoes = [...edicoesDoEvento(evento), ...(online ? edicoesDoEvento(online) : [])]
    const vazios = semEdicao.filter((a) => !edicoes.some((e) => e.ano === a.ano))
    return <Mural itens={[...edicoes.map((e) => ({ ano: e.ano, codigo: e.podio[0], online: e.evento === online ? online : undefined })), ...vazios.map((a) => ({ ano: a.ano, codigo: null }))]} />
}

/** Winner of the Troféu Torcida of every year, in the same wall as the champions. */
export function TorcidaPorAno({ evento }: { evento: 'copa-bixe' | 'copa-eng' }) {
    return <Mural itens={torcidaDoEvento(evento).map((t) => ({ ano: t.ano, codigo: t.atletica }))} />
}

/** The nine atléticas, side by side, only the shields: each one is a link, named for screen readers and in the browser's tip. */
function AsAtleticas({ nasCopas }: { nasCopas?: boolean }) {
    const atleticas = useAsync(listarAtleticas, [])
    if (!atleticas.dados?.length) return null
    return (
        <ul className="m-0 grid list-none grid-cols-3 justify-items-start gap-x-2 gap-y-6 p-0 sm:grid-cols-5 leu-md:grid-cols-9">
            {atleticas.dados.map((a) => {
                const sigla = nasCopas ? siglaNasCopas(a.siglaCompleta) : a.siglaCompleta
                return (
                    <li key={a.siglaCompleta}>
                        <Link to={`/atleticas/${a.siglaCompleta}`} aria-label={sigla} title={sigla} className="block transition-transform duration-200 hover:-translate-y-0.5">
                            <EscudoAtletica atletica={a} semMoldura decorativo className="[--tamanho:80px]" />
                        </Link>
                    </li>
                )
            })}
        </ul>
    )
}

const paragrafo = 'm-0 max-w-[65ch] text-lg leading-[1.6] text-pretty'

/**
 * Opening of every event page, always in this order: about (with who organises it), who takes part, how it works and the
 * modalities (or the kinds of challenge). The text is in data/paginasEventos.ts. `children` goes under the opening text.
 */
export function AberturaEvento({ texto, nasCopas, children }: { texto: TextoEvento; nasCopas?: boolean; children?: ReactNode }) {
    return (
        <>
            <Secao titulo="Sobre" id="sobre">
                <p className="m-0 max-w-[46ch] text-[22px] leading-[1.4] font-medium text-pretty leu-md:text-[28px] leu-md:leading-[1.35]"><ComNegrito texto={texto.sobre} /></p>
                <div className="mt-8 flex items-center gap-4 leu-md:mt-10">
                    {texto.organizacao.simbolo && <img src={texto.organizacao.simbolo} alt="" width={80} height={80} decoding="async" className="block size-[72px] shrink-0 object-contain leu-md:size-20" />}
                    <dl className="m-0 flex flex-wrap items-start gap-x-14 gap-y-6">
                        <div>
                            <dt className="text-leu-gray-700">Organização</dt>
                            <dd className="m-0 mt-1 max-w-[30ch] text-lg leading-snug font-semibold text-pretty">{texto.organizacao.nome}</dd>
                        </div>
                        {texto.onde && (
                            <div>
                                <dt className="text-leu-gray-700">Onde</dt>
                                <dd className="m-0 mt-1 text-lg leading-snug font-semibold">{texto.onde}</dd>
                            </div>
                        )}
                    </dl>
                </div>
                {children}
            </Secao>
            <Secao titulo="Quem participa" id="quem-participa">
                {texto.quemParticipa && <p className={paragrafo}>{texto.quemParticipa}</p>}
                {texto.mostrarAtleticas && <AsAtleticas nasCopas={nasCopas} />}
            </Secao>
            <Secao titulo="Como funciona" id="como-funciona">
                <p className={paragrafo}>{texto.comoFunciona}</p>
            </Secao>
            {texto.provas && (
                <Secao titulo="Provas" id="provas">
                    <ul className="m-0 grid list-none gap-x-10 p-0 sm:grid-cols-2 leu-md:grid-cols-3">
                        {texto.provas.map((p) => (
                            <li key={p.nome} className="border-b border-leu-gray-200 py-4">
                                <p className="m-0 text-lg leading-snug font-semibold">{p.nome}</p>
                                <p className="m-0 mt-1 text-leu-gray-700">{p.texto}</p>
                            </li>
                        ))}
                    </ul>
                </Secao>
            )}
            {texto.modalidades && (
                <Secao titulo="Modalidades" id="modalidades" empilhada>
                    <FaixaModalidades modalidades={texto.modalidades} />
                    {texto.notaModalidades && <p className="m-0 mt-2 max-w-[65ch] text-leu-gray-700">{texto.notaModalidades}</p>}
                </Secao>
            )}
        </>
    )
}

/** Way out to the other events, at the end of every event page. */
export function OutrosEventos({ atual }: { atual: string }) {
    return (
        <Secao titulo="Outros eventos" id="outros-eventos">
            <ul className="m-0 grid list-none grid-cols-2 gap-x-6 gap-y-2 p-0 sm:grid-cols-3">
                {listarItensEventos().filter((i) => i.slug !== atual).map((i) => (
                    <li key={i.slug}><Link to={`/eventos/${i.slug}`} className="condensada inline-flex min-h-(--tap-min) items-center text-[28px] leading-none hover:text-[#C10000] leu-md:text-[36px]">{i.nome}</Link></li>
                ))}
            </ul>
        </Secao>
    )
}

/** Last line of the page: where the information comes from. */
export function RodapeFonte({ fontes }: { fontes?: string }) {
    return <p className="m-0 max-w-none py-6! text-sm text-leu-gray-700">{fontes ? `Fontes: ${fontes}.` : FONTE_PAGINA}</p>
}

/** Placing text: red for titles, neutral for the rest. */
export function Colocacao({ texto }: { texto: string }) {
    return <span className={ehTitulo(texto) ? 'font-bold text-[#C10000]' : 'text-[#4D483F]'}>{texto}</span>
}
