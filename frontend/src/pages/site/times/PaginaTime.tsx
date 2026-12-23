import { IconArrowLeft, IconSend, IconTrophy } from '@tabler/icons-react'
import { useState, type ReactNode } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { Button, IconeCheers, IconeInstagram, LinkRede } from '../../../components/ui'
import { cx } from '../../../lib/cx'
import { corMedalha, medalhaDaColocacao } from '../../../lib/conquistas'
import { urlDmInstagram, urlInstagram } from '../../../lib/formato'
import { temDado } from '../../../lib/temDado'
import type { Time } from '../../../types/site'
import CapaTime from './CapaTime'
import FotoTime from './FotoTime'
import { agruparPorEsporte } from './esportes'
import { subtituloDoTime } from './naipes'

interface Props {
    time: Time
    /** Every team of the site, for the "Outros times" row. */
    todos: Time[]
}

const tituloSecao = 'm-0 mb-4 text-[length:var(--text-h3)]'

function Secao({ titulo, id, children }: { titulo: string; id: string; children: ReactNode }) {
    return (
        <section aria-labelledby={id} className="leu-md:grid leu-md:grid-cols-[240px_minmax(0,1fr)] leu-md:gap-12">
            <h2 id={id} className={tituloSecao}>{titulo}</h2>
            <div>{children}</div>
        </section>
    )
}

/** "4 títulos e pódios", or nothing without results. */
function resumo(n: number): string {
    if (n === 0) return ''
    return n === 1 ? '1 título ou pódio' : `${n} títulos e pódios`
}

/** Team page (/times/:id), laid out like a profile: cover (when there is one), profile photo, name, then sections split by thin lines and a row of the other teams. */
export default function PaginaTime({ time, todos }: Props) {
    const { search } = useLocation()
    const [capaFalhou, setCapaFalhou] = useState(false)

    const subtitulo = subtituloDoTime(time)
    const nomeCompleto = time.naipe === 'misto' ? time.modalidade : `${time.modalidade} ${subtitulo}`
    const palavras = nomeCompleto.split(' ')
    const sobre = temDado(time.sobre) ? time.sobre! : ''
    const conquistas = (time.conquistas ?? [])
        .filter((c) => temDado(c.competicao) && temDado(c.colocacao))
        .sort((a, b) => (a.ano === null ? 1 : 0) - (b.ano === null ? 1 : 0) || (b.ano ?? 0) - (a.ano ?? 0))
    const treinos = time.treinos.filter(temDado)
    const patrocinadores = time.patrocinadores ?? []
    const instagram = temDado(time.instagram) ? time.instagram!.replace(/^@/, '') : undefined
    const cheers = temDado(time.cheers) ? time.cheers : undefined
    const linkTreinar = temDado(time.linkTreinar) ? time.linkTreinar : undefined
    const temCapa = temDado(time.capa) && !capaFalhou
    // Every other team, one per naipe, with the naipes of a sport side by side.
    const outros = agruparPorEsporte(todos).flatMap((e) => e.times).filter((t) => t.id !== time.id)

    return (
        <article className="pb-(--section-y)">
            {/* Only teams with a team photo have a cover, from edge to edge; the others start at the profile photo. */}
            {temDado(time.capa) && (
                // The header floats over the photo; the black block keeps it readable while the photo loads or if it fails.
                <div className="min-h-(--header-h) bg-leu-black">
                    {temCapa && <CapaTime key={time.id} id={time.id} capa={time.capa!} alt={`Foto da equipe de ${nomeCompleto}`} onError={() => setCapaFalhou(true)} />}
                </div>
            )}

            {/* Under a cover the link goes beside the profile photo that overlaps it. */}
            <div className={cx('container-site flex items-center', temCapa ? 'h-14 justify-end' : 'pt-6')}>
                <Link to={{ pathname: '/times', search }} className={cx('inline-flex min-h-(--tap-min) items-center gap-2 font-semibold text-leu-black hover:text-[#C10000]', temCapa && 'leu-md:mr-auto leu-md:ml-48')}>
                    <IconArrowLeft size={20} stroke={1.5} aria-hidden="true" /> Voltar para os times
                </Link>
            </div>

            <div className="container-site">
                {/* Photo and name on the left, contact on the right (below the name on small screens). */}
                <header className="flex flex-col gap-8 pb-10 leu-md:flex-row leu-md:items-end leu-md:justify-between leu-md:gap-12">
                    <div className="min-w-0">
                        <FotoTime
                            time={time}
                            prioridade
                            alt={`Escudo de ${nomeCompleto}`}
                            className={temCapa ? 'relative z-10 -mt-24 ml-4 size-28 border-4 border-white sm:-mt-28 sm:ml-6 sm:size-36' : 'mt-4 size-28 sm:size-36'}
                        />
                        {/* The icon is tied to the last word, so it stays beside the name when the name wraps. */}
                        <h1 aria-label={nomeCompleto} className="mt-5 mb-0 text-[length:clamp(2.25rem,7vw,3.5rem)] leading-none">
                            {palavras.slice(0, -1).join(' ')}{' '}
                            <span className="whitespace-nowrap">
                                {palavras.at(-1)}
                                {instagram && <LinkRede href={urlInstagram(instagram)} nome="Ver perfil no Instagram" descricao={`Perfil no Instagram @${instagram}`} icone={<IconeInstagram tamanho={34} />} className="-my-3 ml-1 align-middle hover:text-leu-red sm:ml-2" />}
                                {cheers && <LinkRede href={cheers} nome="Loja na Cheers" descricao="Loja do time na Cheers" icone={<IconeCheers tamanho={34} />} className="-my-3 ml-1 align-middle hover:text-leu-red sm:ml-2" />}
                            </span>
                        </h1>
                        {conquistas.length > 0 && <p className="m-0 mt-3 text-[#4D483F]">{resumo(conquistas.length)}</p>}
                    </div>

                    {(instagram || linkTreinar) && (
                        <section aria-labelledby="contato-time" className="leu-md:w-[320px] leu-md:shrink-0">
                            <h2 id="contato-time" className="m-0 text-[length:var(--text-h3)]">Fale com o time</h2>
                            {instagram && <p className="m-0 mt-2 text-[#4D483F]">Quer treinar ou tirar dúvidas? Chame no Instagram.</p>}
                            <div className="mt-4 flex flex-col gap-3 sm:max-leu-md:flex-row">
                                {instagram && (
                                    <Button href={urlDmInstagram(instagram)} target="_blank" rel="noopener noreferrer">
                                        <IconSend size={20} stroke={1.5} aria-hidden="true" /> Chamar na DM
                                        <span className="sr-only"> @{instagram} (abre em nova aba)</span>
                                    </Button>
                                )}
                                {linkTreinar && <Button href={linkTreinar} variante="contorno">Quero treinar</Button>}
                            </div>
                        </section>
                    )}
                </header>

                <div className="[&>section]:border-t [&>section]:border-leu-gray-200 [&>section]:py-10">
                    {sobre && (
                        <Secao titulo="Sobre" id="sobre-time">
                            <p className="m-0 max-w-none leading-[1.7] text-[#4D483F]">{sobre}</p>
                        </Secao>
                    )}

                    {conquistas.length > 0 && (
                        <Secao titulo="Conquistas" id="conquistas-time">
                            <ul className="m-0 grid list-none gap-4 p-0">
                                {conquistas.map((c, i) => {
                                    const medalha = medalhaDaColocacao(c.colocacao)
                                    return (
                                        <li key={i} className="flex items-start gap-3">
                                            {medalha ? <IconTrophy size={24} stroke={1.75} className={`mt-0.5 shrink-0 ${corMedalha[medalha]}`} aria-hidden="true" /> : <span className="size-6 shrink-0" aria-hidden="true" />}
                                            <div className="min-w-0 flex-1">
                                                <strong>{c.competicao}</strong>
                                                <p className="m-0 text-[#4D483F]">{c.colocacao}</p>
                                            </div>
                                            {c.ano !== null && <span className="num shrink-0 text-[#4D483F]">{c.ano}</span>}
                                        </li>
                                    )
                                })}
                            </ul>
                        </Secao>
                    )}

                    {treinos.length > 0 && (
                        <Secao titulo="Treinos" id="treinos-time">
                            <ul className="m-0 grid list-none gap-1 p-0">
                                {treinos.map((tr, i) => <li key={i}>{[tr.dias, tr.horario, tr.local].filter(temDado).join(', ')}</li>)}
                            </ul>
                        </Secao>
                    )}

                    {patrocinadores.length > 0 && (
                        <Secao titulo="Patrocinadores" id="patrocinadores-time">
                            <ul className="m-0 list-none divide-y divide-leu-gray-200 p-0">
                                {patrocinadores.map((p) => (
                                    <li key={p.nome} className="py-4 first:pt-0 last:pb-0">
                                        {p.link ? (
                                            <a href={p.link} target="_blank" rel="noopener noreferrer" className="toque font-bold text-leu-black pointer-coarse:-my-2.5 underline underline-offset-4 hover:text-[#C10000]">
                                                {p.nome}<span className="sr-only"> (abre em nova aba)</span>
                                            </a>
                                        ) : (
                                            <strong>{p.nome}</strong>
                                        )}
                                        <p className="m-0 text-[#4D483F]">{p.area}</p>
                                    </li>
                                ))}
                            </ul>
                        </Secao>
                    )}
                </div>

                {outros.length > 0 && (
                    <section className="border-t border-leu-gray-200 pt-10" aria-labelledby="outros-times">
                        <h2 id="outros-times" className={tituloSecao}>Outros times</h2>
                        {/* One row of profile photos; it scrolls sideways when it doesn't fit. */}
                        <ul className="-mx-(--gutter) my-0 flex snap-x scroll-px-(--gutter) list-none gap-4 overflow-x-auto px-(--gutter) py-1 pb-3 [scrollbar-width:thin]">
                            {outros.map((t) => (
                                <li key={t.id} className="w-28 shrink-0 snap-start sm:w-32">
                                    <Link to={{ pathname: `/times/${t.id}`, search }} className="group flex w-full flex-col items-center text-center text-base text-leu-black">
                                        <FotoTime time={t} className="size-24 sm:size-28" />
                                        <span className="mt-3 block leading-tight font-semibold group-hover:text-[#C10000]">{t.modalidade}</span>
                                        <span className="mt-1 block text-sm text-[#4D483F]">{subtituloDoTime(t)}</span>
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </section>
                )}
            </div>
        </article>
    )
}
