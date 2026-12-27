import { IconArrowLeft } from '@tabler/icons-react'
import { Fragment, useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import EscudoAtletica from '../../../components/site/EscudoAtletica'
import Secao from '../../../components/site/Secao'
import Paragrafos from '../../../components/site/Paragrafos'
import TextoLongo from '../../../components/site/TextoLongo'
import { textoCorrido } from '../../../components/site/estilosPagina'
import { IconeCheers, IconeInstagram, LinkRede } from '../../../components/ui'
import { escudosMonocromaticos } from '../../../data/atleticas'
import { capasEventos } from '../../../data/capasEventos'
import { capaCelular } from '../../../data/capasTimes'
import { edicoesDoEvento, nomeEvento, rankingDeTitulos, type Evento } from '../../../data/historicoCampeoes'
import type { TextoEvento } from '../../../data/paginasEventos'
import { useAsync } from '../../../hooks/useAsync'
import { cx } from '../../../lib/cx'
import { ehTitulo } from '../../../lib/conquistas'
import { urlInstagram } from '../../../lib/formato'
import { listarAtleticas } from '../../../services/leu'
import { campeaAtualDe, escudoDe, FONTE_PAGINA, listarItensEventos, nomeDaAtletica, siglaNasCopas, type EventoComCampea } from './dados'
import ComNegrito from './ComNegrito'
import GradeModalidades from './GradeModalidades'

/** The only answer of an atlética to the mouse, on any point of its link (the `group`): the shield grows. Nothing else changes, and nothing around it moves. */
export const escudoReage = 'transition-transform duration-300 ease-elastico motion-safe:group-hover:scale-110'

/** Logo of an event (public/eventos/<slug>.webp), square corners, sized by className; renders nothing when the file is missing. */
export function LogoEvento({ src, className }: { src?: string; className?: string }) {
    const [falhou, setFalhou] = useState(false)
    if (!src || falhou) return null
    return <img src={src} alt="" width={160} height={160} decoding="async" className={cx('block shrink-0 object-contain', className)} onError={() => setFalhou(true)} />
}

/** Current champion of an event, on the black top: shield (a one-colour one is drawn in white, which reads on black), sigla and year; what it is stays only for screen readers. Links to the atlética. */
function CampeaAtual({ evento, sobreFoto }: { evento: EventoComCampea; sobreFoto?: boolean }) {
    const atleticas = useAsync(listarAtleticas, [])
    const campea = campeaAtualDe(evento)
    if (!campea) return null
    return (
        <Link to={`/atleticas/${campea.id}`} className={cx('group flex items-center gap-5 text-leu-paper', sobreFoto && 'portrait:hidden')}>
            <EscudoAtletica atletica={escudoDe(campea.id, atleticas.dados)} semMoldura decorativo className={cx('[--tamanho:72px] leu-md:[--tamanho:104px]', escudoReage, escudosMonocromaticos.has(campea.id) && 'brightness-0 invert')} />
            <span className="min-w-0">
                <span className="sr-only">Atual campeã: </span>
                <span className="num block text-[36px] leading-none font-extrabold leu-md:text-[44px]">{campea.id}</span>
                <span className="mt-1 block text-sm text-leu-gray-200">Edição <span className="num">{campea.ano}</span></span>
            </span>
        </Link>
    )
}

/** Portrait screens: shield of the current champion with the year under it, inside the photo, at its bottom right. The sigla is not written: it stays for screen readers. */
function EscudoNaFoto({ evento }: { evento: EventoComCampea }) {
    const atleticas = useAsync(listarAtleticas, [])
    const campea = campeaAtualDe(evento)
    if (!campea) return null
    return (
        <div className="absolute inset-0 bg-[radial-gradient(circle_130px_at_calc(100%-56px)_calc(100%-34px),rgb(10_10_10/0.78)_0%,rgb(10_10_10/0.56)_45%,transparent_100%)] md:bg-[radial-gradient(circle_230px_at_calc(100%-90px)_calc(100%-80px),rgb(10_10_10/0.78)_0%,rgb(10_10_10/0.56)_45%,transparent_100%)] landscape:hidden">
            <div className="container-site absolute inset-x-0 bottom-3 flex justify-end md:bottom-8">
                <Link to={`/atleticas/${campea.id}`} className="flex flex-col items-center gap-1.5 text-leu-paper focus-visible:shadow-(--focus-ring-dark)">
                    <EscudoAtletica atletica={escudoDe(campea.id, atleticas.dados)} semMoldura decorativo className={cx('[--tamanho:68px] md:[--tamanho:120px]', escudosMonocromaticos.has(campea.id) && 'brightness-0 invert')} />
                    <span className="sr-only">Atual campeã: {campea.id}, </span>
                    <span className="block text-sm leading-tight font-semibold md:text-lg">Edição <span className="num">{campea.ano}</span></span>
                </Link>
            </div>
        </div>
    )
}

/** Titles of the LEU in a competition, in the place where the LEU events show the current champion. */
function TitulosDaLeu({ total, ultimo, sobreFoto }: { total: number; ultimo: number; sobreFoto?: boolean }) {
    return (
        <p className="m-0">
            <span className="flex items-baseline gap-3"><span className="num text-[64px] leading-[0.9] font-extrabold leu-md:text-[88px]">{total}</span><span className="num text-[24px] leading-none font-extrabold leu-md:text-[28px]">{total === 1 ? 'título da LEU' : 'títulos da LEU'}</span></span>
            <span className={cx('mt-2 block text-base', sobreFoto ? 'landscape:text-leu-gray-200 portrait:text-leu-gray-700' : 'text-leu-gray-400')}>O mais recente em <span className="num">{ultimo}</span></span>
        </p>
    )
}

/** Networks of an event of its own (JubiLEU): the Instagram handle, without the @, and the page on Cheers. */
export interface RedesDoEvento { instagram: string; cheers: string }

/** Name of the event, with the icons of its networks beside it, tied to the name like on the team pages. `sobreFoto`: on portrait screens the name is over white. */
function NomeDoEvento({ nome, redes, sobreFoto }: { nome: string; redes?: RedesDoEvento; sobreFoto?: boolean }) {
    if (!redes) return <h1 className="m-0">{nome}</h1>
    const rede = {
        posicao: 'acima',
        className: cx('-my-3 ml-1 align-middle sm:ml-2', sobreFoto ? 'portrait:hover:text-leu-red landscape:hover:text-leu-red-on-dark' : 'hover:text-leu-red-on-dark'),
        classeEtiqueta: sobreFoto ? 'portrait:bg-leu-black portrait:text-leu-paper' : undefined,
    } as const
    return (
        <h1 aria-label={nome} className="m-0 whitespace-nowrap">
            {nome}
            <LinkRede href={urlInstagram(redes.instagram)} nome="Ver perfil no Instagram" descricao={`Perfil no Instagram @${redes.instagram}`} icone={<IconeInstagram tamanho={34} />} {...rede} />
            <LinkRede href={redes.cheers} nome="Página na Cheers" descricao={`${nome} na Cheers`} icone={<IconeCheers tamanho={34} />} {...rede} />
        </h1>
    )
}

/** Darkens only the base of the photo, in eased steps, so that it has no visible edge. */
const sombraDaCapa = 'landscape:bg-[linear-gradient(0deg,rgb(10_10_10/0.8)_0%,rgb(10_10_10/0.64)_32%,rgb(10_10_10/0.36)_60%,rgb(10_10_10/0.12)_82%,transparent_100%)]'

/**
 * Opening of an event with its cover photo, chosen by the orientation of the screen like the team pages.
 * Landscape: name and current champion (or the titles of the LEU, in the TUSCA) inside the photo, at its base. Portrait: whole photo on top, with only the shield and year of the champion over it, and the name on white below.
 * The logo only shows over the photo: its file has a black background.
 */
function CapaEvento({ nome, logo, redes, evento, titulos, onError }: { nome: string; logo?: string; redes?: RedesDoEvento; evento: EventoComCampea | 'tusca'; titulos?: { total: number; ultimo: number }; onError: () => void }) {
    const { url, larga, emPe, enquadramento, alt } = capasEventos[evento]
    return (
        <header className="relative portrait:text-leu-black landscape:bg-leu-black landscape:text-leu-paper landscape:[&_:focus-visible]:shadow-(--focus-ring-dark)">
            <div data-capa className="relative bg-leu-black">
                <picture className="block">
                    <source media="(orientation: portrait)" srcSet={capaCelular(url)} width={emPe[0]} height={emPe[1]} />
                    <img src={url} alt={alt} width={larga[0]} height={larga[1]} fetchPriority="high" className="block h-auto w-full object-cover landscape:max-h-svh" style={{ objectPosition: `50% ${enquadramento}%` }} onError={onError} />
                </picture>
                {evento !== 'tusca' && <EscudoNaFoto evento={evento} />}
            </div>
            {/* Landscape: a light shade that keeps the menu readable on bright photos. */}
            <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-[calc(var(--header-h)+40px)] bg-[linear-gradient(180deg,rgb(10_10_10/0.5)_0%,rgb(10_10_10/0.42)_50%,transparent_100%)] portrait:hidden" />
            <div className={cx('landscape:pb-8 landscape:absolute landscape:inset-x-0 landscape:bottom-0 landscape:pt-24 landscape:[@media(max-height:499px)]:pt-14 landscape:[@media(max-height:499px)]:pb-5', sombraDaCapa)}>
                <div className="container-site">
                    <div className="flex flex-wrap items-end justify-between gap-x-14 gap-y-8 portrait:pt-8">
                        <div className="flex min-w-0 items-center gap-5 sm:gap-8">
                            <LogoEvento src={logo} className="size-20 mix-blend-lighten sm:size-24 portrait:hidden landscape:[@media(max-height:499px)]:size-16" />
                            <NomeDoEvento nome={nome} redes={redes} sobreFoto />
                        </div>
                        {evento !== 'tusca' && <CampeaAtual evento={evento} sobreFoto />}
                        {titulos && <TitulosDaLeu {...titulos} sobreFoto />}
                    </div>
                </div>
            </div>
        </header>
    )
}

/**
 * Black top of an event page: back link (same icon as the team and atlética pages), logo, the name in the
 * h1 size and optional organiser; Copa Eng, Copa Bixe, JubiLEU and TUSCA open with their cover photo (CapaEvento) and
 * only fall back to this one when it does not load.
 */
export function CabecalhoEvento({ nome, logo, redes, organizacao, campea, capa = campea, titulos }: { nome: string; logo?: string; redes?: RedesDoEvento; organizacao?: string; campea?: EventoComCampea; capa?: EventoComCampea | 'tusca'; titulos?: { total: number; ultimo: number } }) {
    const [fotoFalhou, setFotoFalhou] = useState(false)
    if (capa && !fotoFalhou) return <CapaEvento nome={nome} logo={logo} redes={redes} evento={capa} titulos={titulos} onError={() => setFotoFalhou(true)} />
    return (
        <header data-capa className="on-dark bg-leu-black text-leu-paper">
            <div className="container-site pt-[calc(var(--header-h)+24px)]">
                <Link to="/campeonatos" className="inline-flex min-h-(--tap-min) items-center gap-2 font-semibold text-leu-paper hover:underline hover:underline-offset-4">
                    <IconArrowLeft size={20} stroke={1.5} aria-hidden="true" /> Voltar para os campeonatos
                </Link>
            </div>
            <div className="container-site grid gap-10 pt-6 pb-12 leu-md:grid-cols-[minmax(0,1fr)_auto] leu-md:items-end leu-md:gap-14 leu-md:pt-10 leu-md:pb-16">
                <div className="flex min-w-0 items-center gap-5 sm:gap-8">
                    {/* The files with their own background (JubiLEU on black, NDU on white) blend into the black top. */}
                    <LogoEvento src={logo} className={cx('size-20 sm:size-24 leu-md:size-[140px]', logo?.includes('jubileu') && 'mix-blend-lighten', logo?.includes('ndu') && 'brightness-200 grayscale invert mix-blend-lighten')} />
                    <div className="min-w-0">
                        <NomeDoEvento nome={nome} redes={redes} />
                        {organizacao && <p className="m-0 mt-4 text-lg text-leu-gray-400">{organizacao}</p>}
                    </div>
                </div>
                {campea && <CampeaAtual evento={campea} />}
                {titulos && <TitulosDaLeu {...titulos} />}
            </div>
        </header>
    )
}

/** Sections split by thin lines, like the team pages, but on large screens the air follows the content: short texts sit close together, the opening has more and the results have the most. */
const corpoEvento = 'container-site [&>*]:py-10 leu-md:[&>*]:py-12 leu-md:[&>*:has(>#sobre)]:py-16 leu-md:[&>*:has(>#ranking,>#campeas,>#resultados)]:py-20 [&>*+*]:border-t [&>*+*]:border-leu-gray-200 [&>[data-faixa]]:border-t-0 [&>[data-faixa]+*]:border-t-0'

/** Body of an event page under the black top. */
export function CorpoEvento({ children }: { children: ReactNode }) {
    return <div className={corpoEvento}>{children}</div>
}

/** "Como funciona": the text of the event (comoFunciona in eventos.json). */
export function ComoFunciona({ texto, children }: { texto: string; children?: ReactNode }) {
    return (
        <Secao titulo="Como funciona" id="como-funciona">
            <TextoLongo className="max-w-[72ch] text-[17px] sm:text-lg leading-[1.6]">{texto}</TextoLongo>
            {children}
        </Secao>
    )
}

/** "Copa E-ngenharia": the line never breaks at the hyphen of the name. That it was online is said only in the note under the wall of years. */
function NomeSemQuebra({ evento }: { evento: Evento }) {
    return <>{nomeEvento[evento].split(' ').map((p) => <Fragment key={p}><span className="whitespace-nowrap">{p}</span> </Fragment>)}</>
}

interface LinhaDoRanking { codigo: string; id: string; sigla: string; titulos: number; anos: number[]; posicao: number; online?: Evento }

/**
 * Atléticas by number of titles, champions only. A tie shares the position, and the one with the latest title comes
 * first. `online`: event held online in the place of this one (Copa E-ngenharia); its champions enter in lines of their
 * own, always with the name of the event.
 */
function linhasDoRanking(evento: Evento, online?: Evento): LinhaDoRanking[] {
    return [evento, ...(online ? [online] : [])]
        .flatMap((ev) => rankingDeTitulos(ev).map(({ codigo, titulos }) => {
            const id = nomeDaAtletica(codigo)
            const anos = edicoesDoEvento(ev).filter((e) => e.podio[0] === codigo).map((e) => e.ano)
            return { codigo, id, sigla: evento === 'jubileu' ? id : siglaNasCopas(id), titulos, anos, online: ev === online ? online : undefined }
        }))
        .sort((a, b) => b.titulos - a.titulos || b.anos[0] - a.anos[0])
        .map((r, _, todas) => ({ ...r, posicao: todas.findIndex((x) => x.titulos === r.titulos) + 1 }))
}

/** Years of the titles in a column of their own, always at the same distance, so they line up from one atlética to the other. The ones of the online event say its name. */
function AnosDosTitulos({ linha }: { linha: LinhaDoRanking }) {
    return (
        <span className="block">
            <span className="num grid grid-cols-[repeat(3,max-content)] gap-x-5 gap-y-1.5 text-lg leading-none font-semibold md:grid-cols-[repeat(5,max-content)] leu-lg:gap-x-8 leu-lg:gap-y-3 leu-lg:text-[22px]">
                {linha.anos.map((ano, i) => <span key={ano}>{ano}{i < linha.anos.length - 1 && <span className="sr-only">, </span>}</span>)}
            </span>
            {linha.online && <span className="mt-2 block leading-tight text-leu-gray-700">na <NomeSemQuebra evento={linha.online} /></span>}
        </span>
    )
}

/**
 * Ranking by number of titles: a black line opens each number, and everyone who has that many comes beside it, one
 * under the other with a thin line between them, so a tie shows by itself. The years have their own column. The leaders
 * are large, and only their number is red.
 */
export function RankingAtleticas({ evento, online }: { evento: Evento; online?: Evento }) {
    const atleticas = useAsync(listarAtleticas, [])
    const linhas = linhasDoRanking(evento, online)
    const grupos = [...new Set(linhas.map((r) => r.posicao))].map((posicao) => linhas.filter((r) => r.posicao === posicao))
    return (
        <ol className="m-0 list-none p-0 leu-md:mt-4">
            {grupos.map((grupo) => {
                const { posicao, titulos } = grupo[0]
                const lider = posicao === 1
                return (
                    <li key={posicao} className="grid grid-cols-[5rem_minmax(0,1fr)] gap-x-4 border-t-2 border-leu-black min-[390px]:gap-x-6 leu-md:grid-cols-[280px_minmax(0,1fr)] leu-md:gap-x-8">
                        <p className={cx('num m-0 flex flex-col gap-3 leading-none leu-md:flex-row leu-md:gap-5', lider ? 'py-6 leu-md:items-end leu-md:self-start leu-md:py-10' : 'py-5 leu-md:items-center leu-md:self-start leu-md:py-7')}>
                            <span className={cx('font-extrabold leu-md:min-w-[5.25rem]', lider ? 'text-[88px] leading-[0.74] text-leu-red leu-md:text-[168px]' : 'text-[44px] leading-[0.76] leu-md:text-[64px]')}>{titulos}</span>
                            <span>
                                <span className={cx('block font-extrabold', lider ? 'text-[24px] leu-md:text-[40px]' : 'text-[20px] leu-md:text-[28px]')}>{titulos === 1 ? 'título' : 'títulos'}</span>
                                <span className="mt-1.5 block text-leu-gray-700 leu-md:text-lg leu-md:leading-none">{posicao}º lugar</span>
                            </span>
                        </p>
                        <ul className="m-0 grid list-none grid-cols-1 p-0">
                            {grupo.map((r) => (
                                <li key={r.codigo} className="border-leu-gray-200 not-first:border-t">
                                    <Link to={`/atleticas/${r.id}`} className={cx('group grid grid-cols-1 items-center gap-x-6 gap-y-4 text-leu-black md:grid-cols-[17rem_minmax(0,1fr)] leu-lg:grid-cols-[25rem_minmax(0,1fr)] leu-lg:gap-x-8', lider ? 'py-6 leu-md:py-8' : 'py-5')}>
                                        <span className={cx('flex items-center', lider ? 'gap-3 min-[390px]:gap-4 leu-lg:gap-7' : 'gap-3 min-[390px]:gap-4 leu-lg:gap-6')}>
                                            <EscudoAtletica atletica={escudoDe(r.id, atleticas.dados)} semMoldura decorativo className={cx(lider ? '[--tamanho:56px] min-[390px]:[--tamanho:80px] md:[--tamanho:96px] leu-lg:[--tamanho:136px]' : '[--tamanho:52px] leu-md:[--tamanho:64px] leu-lg:[--tamanho:72px]', escudoReage)} />
                                            <span className={cx('condensada block leading-none', lider ? 'text-[30px] min-[390px]:text-[40px] md:text-[44px] leu-lg:text-[64px]' : 'text-[26px] leu-md:text-[32px] leu-lg:text-[36px]')}>{r.sigla}</span>
                                        </span>
                                        <AnosDosTitulos linha={r} />
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </li>
                )
            })}
        </ol>
    )
}

/** Wall of shields of the Copas, one per year, newest first. Each year is white on its own black block, apart from the next one, so it is clear which atlética it belongs to. `online` writes the name of the event under the atlética. */
function Mural({ itens }: { itens: { ano: number; codigo: string; online?: Evento }[] }) {
    const atleticas = useAsync(listarAtleticas, [])
    return (
        <ol className="m-0 grid list-none grid-cols-3 gap-x-3 gap-y-9 p-0 min-[390px]:grid-cols-4 sm:grid-cols-6 sm:gap-x-5 leu-md:mt-4 leu-md:gap-y-14 leu-lg:grid-cols-8 leu-lg:gap-x-6">
            {[...itens].sort((a, b) => b.ano - a.ano).map(({ ano, codigo, online }) => (
                <li key={ano}>
                    <Link to={`/atleticas/${nomeDaAtletica(codigo)}`} className="group flex flex-col items-center text-center text-leu-black">
                        <span className="num w-full bg-leu-black py-2 text-[22px] leading-none font-extrabold text-leu-paper leu-lg:py-2.5 leu-lg:text-[28px]">{ano}</span>
                        <EscudoAtletica atletica={escudoDe(nomeDaAtletica(codigo), atleticas.dados)} semMoldura decorativo className={cx('mt-4 [--tamanho:64px] sm:[--tamanho:80px] leu-lg:mt-5 leu-lg:[--tamanho:104px]', escudoReage)} />
                        <span className="mt-3 text-[15px] leading-tight font-bold leu-lg:mt-4 leu-lg:text-lg leu-lg:leading-tight">{siglaNasCopas(nomeDaAtletica(codigo))}</span>
                        {online && <span className="mt-1 text-[13px] leading-tight text-leu-gray-700 leu-lg:text-sm leu-lg:leading-tight"><NomeSemQuebra evento={online} /></span>}
                    </Link>
                </li>
            ))}
        </ol>
    )
}

/**
 * Champion of every edition of a Copa. The years of the `online` event come with its name. The years without any edition
 * stay out of the wall and are named in the note under it, before `children`.
 */
export function CampeasPorAno({ evento, nome, online, semEdicao, children }: { evento: 'copa-bixe' | 'copa-eng'; nome: string; online?: Evento; semEdicao: { ano: number }[]; children?: ReactNode }) {
    const edicoes = [...edicoesDoEvento(evento), ...(online ? edicoesDoEvento(online) : [])]
    const anosSem = semEdicao.map((a) => a.ano).filter((ano) => !edicoes.some((e) => e.ano === ano)).sort((a, b) => a - b)
    return (
        <>
            <Mural itens={edicoes.map((e) => ({ ano: e.ano, codigo: e.podio[0], online: e.evento === online ? online : undefined }))} />
            {(anosSem.length > 0 || children) && (
                <TextoLongo className="mt-8 max-w-[65ch] text-leu-gray-700">
                    {anosSem.length > 0 && <>Não teve {nome} em {new Intl.ListFormat('pt-BR').format(anosSem.map(String))}. </>}
                    {children}
                </TextoLongo>
            )}
        </>
    )
}

/** The nine atléticas, side by side, only the shields: each one is a link, named for screen readers and in the browser's tip. */
export function AsAtleticas({ nasCopas }: { nasCopas?: boolean }) {
    const atleticas = useAsync(listarAtleticas, [])
    if (!atleticas.dados?.length) return null
    return (
        <ul className="m-0 grid list-none grid-cols-3 justify-items-start gap-x-2 gap-y-6 p-0 sm:grid-cols-5 leu-md:grid-cols-9">
            {atleticas.dados.map((a) => {
                const sigla = nasCopas ? siglaNasCopas(a.siglaCompleta) : a.siglaCompleta
                return (
                    <li key={a.siglaCompleta}>
                        <Link to={`/atleticas/${a.siglaCompleta}`} aria-label={sigla} title={sigla} className="group block">
                            <EscudoAtletica atletica={a} semMoldura decorativo className={cx('[--tamanho:80px]', escudoReage)} />
                        </Link>
                    </li>
                )
            })}
        </ul>
    )
}

const paragrafo = cx(textoCorrido, 'max-w-none')

/**
 * Opening of the pages of the competitions the LEU takes part in, always in this order: about (with who organises it), who
 * takes part, how it works and the modalities. The LEU events have the same order in eventos-da-leu/PaginaDaLeu.tsx. The text is in data/paginasEventos.ts. `children` goes under the opening text, and `campeoes` right after that section.
 */
export function AberturaEvento({ texto, campeoes, children }: { texto: TextoEvento; campeoes?: ReactNode; children?: ReactNode }) {
    return (
        <>
            <Secao titulo="Sobre" id="sobre">
                <Paragrafos texto={texto.sobre} className={paragrafo}>{(p) => <ComNegrito texto={p} />}</Paragrafos>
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
            {campeoes}
            <Secao titulo="Quem participa" id="quem-participa">
                <TextoLongo className={paragrafo}>{texto.quemParticipa}</TextoLongo>
            </Secao>
            <Secao titulo="Como funciona" id="como-funciona">
                <TextoLongo className={paragrafo}>{texto.comoFunciona}</TextoLongo>
            </Secao>
            {texto.modalidades && (
                <Secao titulo="Modalidades" id="modalidades" empilhada>
                    <GradeModalidades modalidades={texto.modalidades} comTimes />
                    {texto.notaModalidades && <TextoLongo className="mt-8 max-w-[65ch] text-leu-gray-700">{texto.notaModalidades}</TextoLongo>}
                </Secao>
            )}
        </>
    )
}

/** Way out to the other events, at the end of every event page. */
export function OutrosEventos({ atual }: { atual: string }) {
    return (
        <Secao titulo="Outros campeonatos" id="outros-campeonatos">
            <ul className="m-0 -mt-2 grid list-none grid-cols-2 gap-x-6 gap-y-2 p-0 sm:grid-cols-3">
                {listarItensEventos().filter((i) => i.slug !== atual).map((i) => (
                    <li key={i.slug}><Link to={`/campeonatos/${i.slug}`} className="condensada inline-flex min-h-(--tap-min) items-center text-[28px] leading-none hover:text-leu-red leu-md:text-[36px]">{i.nome}</Link></li>
                ))}
            </ul>
        </Secao>
    )
}

/** Overall placings of the LEU, newest first: the year in the size of the other results. */
export function ColocacaoGeral({ geral }: { geral: { ano: number; colocacao: string }[] }) {
    return (
        <ul className="m-0 flex list-none flex-wrap gap-x-14 gap-y-6 p-0">
            {[...geral].sort((a, b) => b.ano - a.ano).map((g) => (
                <li key={g.ano}><span className="num mb-1 block text-[28px] leading-none font-extrabold">{g.ano}</span><Colocacao texto={g.colocacao} /></li>
            ))}
        </ul>
    )
}

/** Last line of the page: where the information comes from. */
export function RodapeFonte({ fontes }: { fontes?: string }) {
    return <p className="m-0 max-w-none py-6! text-sm text-leu-gray-700">{fontes ? `Fontes: ${fontes}.` : FONTE_PAGINA}</p>
}

/** Placing text: red for titles, neutral for the rest. */
export function Colocacao({ texto }: { texto: string }) {
    return <span className={ehTitulo(texto) ? 'font-bold text-leu-red' : 'text-leu-gray-700'}>{texto}</span>
}
