import { IconArrowLeft } from '@tabler/icons-react'
import { Fragment, useState, type ReactNode } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import EscudoAtletica from '../../../components/site/EscudoAtletica'
import Secao from '../../../components/site/Secao'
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
                <div className="flex min-w-0 items-center gap-5 sm:gap-8">
                    {/* The files with their own background (JubiLEU on black, NDU on white) blend into the black top. */}
                    <LogoEvento src={logo} className={cx('size-20 sm:size-24 leu-md:size-[140px]', logo?.includes('jubileu') && 'mix-blend-lighten', logo?.includes('ndu') && 'brightness-200 grayscale invert mix-blend-lighten')} />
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

/** Sections split by thin lines, like the team pages, but on large screens the air follows the content: short texts sit close together, the opening has more and the results have the most. */
const corpoEvento = 'container-site [&>*]:py-10 leu-md:[&>*]:py-12 leu-md:[&>*:has(>#sobre)]:py-16 leu-md:[&>*:has(>#campeas,>#resultados)]:py-20 [&>*+*]:border-t [&>*+*]:border-leu-gray-200 [&>[data-faixa]]:border-t-0 [&>[data-faixa]+*]:border-t-0'

/** Body of an event page under the black top. */
export function CorpoEvento({ children }: { children: ReactNode }) {
    return <div className={corpoEvento}>{children}</div>
}

/** Section on a strip of colour that goes from edge to edge of the screen. The colour is a shadow cut at the sides, so it does not widen the page. */
export function FaixaDeCor({ cor, children }: { cor: 'bege' | 'vermelho'; children: ReactNode }) {
    return (
        <div data-faixa className={cx('[clip-path:inset(0_-100vmax)] leu-md:py-20!', cor === 'bege' ? 'bg-leu-gray-100 shadow-[0_0_0_100vmax_var(--color-leu-gray-100)]' : 'on-dark bg-leu-red text-leu-paper shadow-[0_0_0_100vmax_var(--color-leu-red)]')}>
            {children}
        </div>
    )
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
            <EscudoAtletica atletica={escudoDe(id, atleticas.dados)} semMoldura decorativo className={grande ? '[--tamanho:48px] leu-md:[--tamanho:64px]' : 'max-sm:hidden [--tamanho:32px]'} />
            {nasCopas ? siglaNasCopas(id) : id}
        </Link>
    )
}

/** "Copa E-ngenharia (online)": the line never breaks at the hyphen of the name. */
function NomeOnline({ evento }: { evento: Evento }) {
    return <>{nomeEvento[evento].split(' ').map((p) => <Fragment key={p}><span className="whitespace-nowrap">{p}</span> </Fragment>)}(online)</>
}

interface LinhaDoRanking { codigo: string; titulos: number; evento: Evento; anos: number[]; posicao: number }

/**
 * Atléticas by number of titles, champions only. A tie shares the position, and the one with the latest title comes
 * first. `online`: event held online in the place of this one (Copa E-ngenharia); its champions enter in lines of their own.
 */
function linhasDoRanking(evento: Evento, online?: Evento): LinhaDoRanking[] {
    const linhas = [evento, ...(online ? [online] : [])]
        .flatMap((ev) => rankingDeTitulos(ev).map((r) => ({ codigo: r.codigo, titulos: r.titulos, evento: ev, anos: edicoesDoEvento(ev).filter((e) => e.podio[0] === r.codigo).map((e) => e.ano) })))
        .sort((a, b) => b.titulos - a.titulos || b.anos[0] - a.anos[0])
    return linhas.map((r) => ({ ...r, posicao: linhas.findIndex((x) => x.titulos === r.titulos) + 1 }))
}

/** One red block per title with its year inside, on the same grid in every line: the longer the row, the more titles. The online ones are only outlined. */
function BlocosDeTitulos({ anos, colunas, vazado }: { anos: number[]; colunas: number; vazado?: boolean }) {
    return (
        <ul className="m-0 grid list-none gap-0.5 p-0 sm:gap-1" style={{ gridTemplateColumns: `repeat(${colunas}, minmax(0, 3rem))` }}>
            {anos.map((ano) => (
                <li key={ano} className={cx('num flex h-9 items-center justify-center text-[15px] leading-none font-bold sm:h-11 sm:text-[18px]', vazado ? 'text-[#C10000] inset-ring-2 inset-ring-[#C10000]' : 'bg-leu-red text-leu-paper')}>{ano}</li>
            ))}
        </ul>
    )
}

/** Ranking in lines: position, atlética, its titles as blocks and the total. */
function RankingBlocos({ linhas, evento, online }: { linhas: LinhaDoRanking[]; evento: Evento; online?: Evento }) {
    const colunas = Math.max(...linhas.map((r) => r.titulos))
    return (
        <ol className="m-0 list-none p-0">
            {linhas.map((r) => (
                <li key={r.evento + r.codigo} className="grid grid-cols-[2.25rem_minmax(0,1fr)_auto] items-center gap-x-2 gap-y-3 border-b border-leu-black/15 py-5 first:pt-0 last:border-b-0 last:pb-0 sm:grid-cols-[3.5rem_minmax(0,1fr)_auto] leu-lg:grid-cols-[3.5rem_13rem_minmax(0,1fr)_auto]">
                    <span className="num text-[24px] leading-none text-leu-gray-700 leu-md:text-[28px]">{r.posicao}º</span>
                    <AtleticaComEscudo codigo={r.codigo} nasCopas={evento !== 'jubileu'} grande />
                    <div className="max-leu-lg:order-4 max-leu-lg:col-span-3 sm:max-leu-lg:col-span-2 sm:max-leu-lg:col-start-2">
                        {r.evento === online && <p className="m-0 mb-1.5 text-sm font-semibold"><NomeOnline evento={r.evento} /></p>}
                        <BlocosDeTitulos anos={r.anos} colunas={colunas} vazado={r.evento === online} />
                    </div>
                    <span className="flex items-baseline justify-end gap-1.5 leading-none"><span className="num text-[36px] leading-none font-extrabold leu-md:text-[44px]">{r.titulos}</span><span className="w-[2.75em] text-sm">{r.titulos === 1 ? 'título' : 'títulos'}</span></span>
                </li>
            ))}
        </ol>
    )
}

/** Ranking with the leaders apart, on black, and the others in lines under them. */
function RankingLideres({ linhas, evento, online }: { linhas: LinhaDoRanking[]; evento: Evento; online?: Evento }) {
    const atleticas = useAsync(listarAtleticas, [])
    const sigla = (codigo: string) => (evento === 'jubileu' ? nomeDaAtletica(codigo) : siglaNasCopas(nomeDaAtletica(codigo)))
    const lideres = linhas.filter((r) => r.posicao === 1)
    return (
        <>
            <ol className={cx('on-dark m-0 grid list-none gap-1 p-0', lideres.length > 1 && 'sm:grid-cols-2')}>
                {lideres.map((r) => (
                    <li key={r.codigo}>
                        <Link to={`/atleticas/${nomeDaAtletica(r.codigo)}`} className="group flex h-full flex-col bg-leu-black p-6 text-leu-paper leu-md:p-8">
                            <span className="flex items-start justify-between gap-4">
                                <EscudoAtletica atletica={escudoDe(nomeDaAtletica(r.codigo), atleticas.dados)} semMoldura decorativo className={cx('[--tamanho:96px] leu-lg:[--tamanho:136px]', escudosMonocromaticos.has(r.codigo) && 'brightness-0 invert')} />
                                <span className="text-right"><span className="num block text-[88px] leading-[0.8] font-extrabold leu-lg:text-[128px]">{r.titulos}</span><span className="mt-3 block">{r.titulos === 1 ? 'título' : 'títulos'}</span></span>
                            </span>
                            <span className="num mt-6 text-[32px] leading-none font-extrabold group-hover:underline group-hover:underline-offset-4 leu-md:text-[40px]">1º {sigla(r.codigo)}</span>
                            <span className="num mt-3 text-leu-gray-400">{r.anos.join(', ')}</span>
                        </Link>
                    </li>
                ))}
            </ol>
            <div className="mt-8"><RankingBlocos linhas={linhas.filter((r) => r.posicao > 1)} evento={evento} online={online} /></div>
        </>
    )
}

/** PROPOSTA: "?ranking=2" mostra os líderes em destaque e "?ranking=atual", a tabela publicada. Sai depois da escolha. */
export function RankingAtleticas({ evento, online }: { evento: Evento; online?: Evento }) {
    const opcao = useSearchParams()[0].get('ranking')
    const linhas = linhasDoRanking(evento, online)
    if (opcao === 'atual') return <RankingTabela evento={evento} online={online} />
    return opcao === '2' ? <RankingLideres linhas={linhas} evento={evento} online={online} /> : <RankingBlocos linhas={linhas} evento={evento} online={online} />
}

/**
 * Atléticas by number of titles, champions only: position, shield, the years it won and the total. A tie shares the
 * position, and the one with the latest title comes first. `online`: event held online in the place of this one (Copa
 * E-ngenharia); its champions enter in lines of their own, always with the name of the event before the years.
 */
function RankingTabela({ evento, online }: { evento: Evento; online?: Evento }) {
    const linhas = [evento, ...(online ? [online] : [])]
        .flatMap((ev) => rankingDeTitulos(ev).map((r) => ({ ...r, evento: ev, anos: edicoesDoEvento(ev).filter((e) => e.podio[0] === r.codigo).map((e) => e.ano) })))
        .sort((a, b) => b.titulos - a.titulos || b.anos[0] - a.anos[0])
    return (
        <ol className="m-0 list-none p-0">
            {linhas.map((r) => (
                <li key={r.evento + r.codigo} className="grid grid-cols-[2.25rem_minmax(0,1fr)_auto] items-center gap-x-2 gap-y-2 border-b border-leu-gray-200 py-4 first:pt-0 last:border-b-0 last:pb-0 sm:grid-cols-[3.5rem_minmax(0,1fr)_auto] leu-md:grid-cols-[3.5rem_14rem_minmax(0,1fr)_auto]">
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
        <ol className="m-0 grid list-none grid-cols-3 gap-x-1.5 gap-y-8 p-0 min-[390px]:grid-cols-4 sm:grid-cols-5 sm:gap-x-3 leu-md:gap-y-10 leu-lg:grid-cols-7">
            {[...itens].sort((a, b) => b.ano - a.ano).map(({ ano, codigo, online }) => (
                <li key={ano}>
                    {codigo ? (
                        <Link to={`/atleticas/${nomeDaAtletica(codigo)}`} className="group flex flex-col items-start text-leu-black">
                            <EscudoAtletica atletica={escudoDe(nomeDaAtletica(codigo), atleticas.dados)} semMoldura decorativo className="[--tamanho:64px] transition-transform duration-200 group-hover:-translate-y-0.5 sm:[--tamanho:76px] leu-lg:[--tamanho:96px]" />
                            <span className="num mt-3 text-[22px] leading-none font-extrabold leu-lg:text-[28px]">{ano}</span>
                            <span className="mt-1 text-sm group-hover:underline group-hover:underline-offset-4">{siglaNasCopas(nomeDaAtletica(codigo))}</span>
                            {online && <strong className="mt-1 text-sm leading-tight"><NomeOnline evento={online} /></strong>}
                        </Link>
                    ) : (
                        <span className="flex flex-col items-start text-leu-gray-700">
                            <span className="h-16 sm:h-[76px] leu-lg:h-24" aria-hidden="true" />
                            <span className="num mt-3 text-[22px] leading-none leu-lg:text-[28px]">{ano}</span>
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
                <p className="m-0 max-w-[46ch] text-[22px] leading-[1.4] font-medium text-pretty leu-md:text-[28px] leu-md:leading-[1.35] leu-lg:text-[32px] leu-lg:leading-[1.3]"><ComNegrito texto={texto.sobre} /></p>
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
                    <ul className="m-0 -mt-4 grid list-none gap-x-10 p-0 sm:grid-cols-2 leu-md:grid-cols-3">
                        {texto.provas.map((p) => (
                            <li key={p.nome} className="border-b border-leu-gray-200 py-4 last:border-b-0 last:pb-0 sm:nth-last-[-n+2]:border-b-0 leu-md:py-6 leu-md:nth-last-[-n+3]:border-b-0">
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
                    {texto.notaModalidades && <p className="m-0 mt-2 max-w-[65ch] text-leu-gray-700 motion-reduce:mt-8">{texto.notaModalidades}</p>}
                </Secao>
            )}
        </>
    )
}

/** Way out to the other events, at the end of every event page. */
export function OutrosEventos({ atual }: { atual: string }) {
    return (
        <Secao titulo="Outros eventos" id="outros-eventos">
            <ul className="m-0 -mt-2 grid list-none grid-cols-2 gap-x-6 gap-y-2 p-0 sm:grid-cols-3">
                {listarItensEventos().filter((i) => i.slug !== atual).map((i) => (
                    <li key={i.slug}><Link to={`/eventos/${i.slug}`} className="condensada inline-flex min-h-(--tap-min) items-center text-[28px] leading-none hover:text-[#C10000] leu-md:text-[36px]">{i.nome}</Link></li>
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
    return <span className={ehTitulo(texto) ? 'font-bold text-[#C10000]' : 'text-[#4D483F]'}>{texto}</span>
}
