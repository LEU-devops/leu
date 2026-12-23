import { IconArrowLeft, IconSend, IconTrophy } from '@tabler/icons-react'
import { useState, type ReactNode } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { Button, IconeInstagram, LinkRede } from '../../../components/ui'
import { capaPequena, tamanhoCapa } from '../../../data/times'
import { corMedalha, medalhaDaColocacao } from '../../../lib/conquistas'
import { urlDmInstagram, urlInstagram } from '../../../lib/formato'
import { temDado } from '../../../lib/temDado'
import type { Time } from '../../../types/site'
import EscolhaNaipe from './EscolhaNaipe'
import FotoTime from './FotoTime'
import { agruparPorEsporte, type Esporte } from './esportes'
import { subtituloDoTime } from './naipes'

interface Props {
    time: Time
    /** Every team of the site, for the "Outros times" row. */
    todos: Time[]
}

const itemOutro = 'group flex w-full cursor-pointer flex-col items-center border-0 bg-transparent p-0 text-center font-body text-base text-leu-black'
const tituloSecao = 'm-0 mb-4 text-[length:var(--text-h3)]'

function Secao({ titulo, id, children }: { titulo: string; id: string; children: ReactNode }) {
    return (
        <section aria-labelledby={id}>
            <h2 id={id} className={tituloSecao}>{titulo}</h2>
            {children}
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
    const [escolhendo, setEscolhendo] = useState<Esporte | null>(null)

    const subtitulo = subtituloDoTime(time)
    const nomeCompleto = time.naipe === 'misto' ? time.modalidade : `${time.modalidade} ${subtitulo}`
    const palavras = nomeCompleto.split(' ')
    const sobre = temDado(time.sobre) ? time.sobre! : ''
    const conquistas = (time.conquistas ?? [])
        .filter((c) => temDado(c.competicao) && temDado(c.colocacao))
        .sort((a, b) => (a.ano === null ? 1 : 0) - (b.ano === null ? 1 : 0) || (b.ano ?? 0) - (a.ano ?? 0))
    const treinos = time.treinos.filter(temDado)
    const instagram = temDado(time.instagram) ? time.instagram!.replace(/^@/, '') : undefined
    const linkTreinar = temDado(time.linkTreinar) ? time.linkTreinar : undefined
    const temCapa = temDado(time.capa) && !capaFalhou
    const [larguraCapa, alturaCapa] = tamanhoCapa(time.id)
    // Every other sport, with the photo of the same naipe when it has one.
    const outros = agruparPorEsporte(todos)
        .filter((e) => !e.times.some((t) => t.id === time.id))
        .map((e) => ({ esporte: e, foto: e.times.find((t) => t.naipe === time.naipe) ?? e.times[0] }))

    return (
        <article className="pb-(--section-y)">
            <div className="container-site pt-6">
                <Link to={{ pathname: '/times', search }} className="inline-flex min-h-(--tap-min) items-center gap-2 font-semibold text-leu-black hover:text-[#C10000]">
                    <IconArrowLeft size={20} stroke={1.5} aria-hidden="true" /> Voltar para os times
                </Link>
            </div>

            {/* Only teams with a team photo have a cover; the others start at the profile photo. It is shown whole, up to about 620px tall. */}
            {temCapa && (
                <div className="container-site mt-2">
                    <img
                        src={time.capa}
                        srcSet={`${capaPequena(time.capa!)} 960w, ${time.capa} ${larguraCapa}w`}
                        sizes="(min-width: 1264px) 1200px, 100vw"
                        alt={`Foto da equipe de ${nomeCompleto}`}
                        width={larguraCapa}
                        height={alturaCapa}
                        style={{ maxWidth: Math.round((620 * larguraCapa) / alturaCapa) }}
                        fetchPriority="high"
                        className="block h-auto w-full bg-leu-black"
                        onError={() => setCapaFalhou(true)}
                    />
                </div>
            )}

            <div className="container-site">
                {/* Photo and name on the left, contact on the right (below the name on small screens). */}
                <header className="flex flex-col gap-8 pb-10 leu-md:flex-row leu-md:items-end leu-md:justify-between leu-md:gap-12">
                    <div className="min-w-0">
                        <FotoTime
                            time={time}
                            prioridade
                            alt={`Escudo de ${nomeCompleto}`}
                            className={temCapa ? 'relative z-10 -mt-10 ml-4 size-28 border-4 border-white sm:-mt-14 sm:ml-6 sm:size-36' : 'mt-4 size-28 sm:size-36'}
                        />
                        {/* The icon is tied to the last word, so it stays beside the name when the name wraps. */}
                        <h1 aria-label={nomeCompleto} className="mt-5 mb-0 text-[length:clamp(2.25rem,7vw,3.5rem)] leading-none">
                            {palavras.slice(0, -1).join(' ')}{' '}
                            <span className="whitespace-nowrap">
                                {palavras.at(-1)}
                                {instagram && <LinkRede href={urlInstagram(instagram)} nome="Ver perfil no Instagram" descricao={`Perfil no Instagram @${instagram}`} icone={<IconeInstagram tamanho={34} />} className="-my-3 ml-1 align-middle hover:text-leu-red sm:ml-2" />}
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

                <div className="max-w-[760px] [&>section]:border-t [&>section]:border-leu-gray-200 [&>section]:py-10">
                    {sobre && (
                        <Secao titulo="Sobre" id="sobre-time">
                            <p className="m-0 max-w-[68ch] leading-[1.7] text-[#4D483F]">{sobre}</p>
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
                </div>

                {outros.length > 0 && (
                    <section className="border-t border-leu-gray-200 pt-10" aria-labelledby="outros-times">
                        <h2 id="outros-times" className={tituloSecao}>Outros times</h2>
                        {/* One row of profile photos; it scrolls sideways when it doesn't fit. */}
                        <ul className="-mx-(--gutter) my-0 flex snap-x scroll-px-(--gutter) list-none gap-4 overflow-x-auto px-(--gutter) py-1 pb-3 [scrollbar-width:thin]">
                            {outros.map(({ esporte, foto }) => {
                                const conteudo = (
                                    <>
                                        <FotoTime time={foto} className="size-24 sm:size-28" />
                                        <span className="mt-3 block leading-tight font-semibold group-hover:text-[#C10000]">{esporte.nome}</span>
                                        <span className="mt-1 block text-sm text-[#4D483F]">{esporte.times.map(subtituloDoTime).join(' e ')}</span>
                                    </>
                                )
                                return (
                                    <li key={esporte.chave} className="w-28 shrink-0 snap-start sm:w-32">
                                        {esporte.times.length > 1 ? (
                                            <button type="button" aria-haspopup="dialog" className={itemOutro} onClick={() => setEscolhendo(esporte)}>{conteudo}</button>
                                        ) : (
                                            <Link to={{ pathname: `/times/${esporte.times[0].id}`, search }} className={itemOutro}>{conteudo}</Link>
                                        )}
                                    </li>
                                )
                            })}
                        </ul>
                    </section>
                )}
            </div>
            {escolhendo && <EscolhaNaipe esporte={escolhendo} search={search} onFechar={() => setEscolhendo(null)} />}
        </article>
    )
}
