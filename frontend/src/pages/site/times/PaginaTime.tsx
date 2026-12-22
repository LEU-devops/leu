import { IconArrowLeft, IconBrandInstagram, IconTrophy } from '@tabler/icons-react'
import { useState, type ReactNode } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { Button } from '../../../components/ui'
import { corMedalha, medalhaDaColocacao } from '../../../lib/conquistas'
import { urlInstagram } from '../../../lib/formato'
import { temDado } from '../../../lib/temDado'
import type { Time } from '../../../types/site'
import MidiaTime from './MidiaTime'
import { agruparPorEsporte, naipesPorExtenso, timeDaCapa, type FiltroNaipes } from './esportes'
import { subtituloDoTime } from './naipes'

interface Props {
    time: Time
    /** All the teams of the same sport (naipes), for the tabs. */
    irmaos: Time[]
    /** Every team of the site, for the "Outros times" row. */
    todos: Time[]
}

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

/** Team page (/times/:id), laid out like a profile: wide cover (or escudo on its colour), escudo, name, then sections split by thin lines and a row of the other teams. */
export default function PaginaTime({ time, irmaos, todos }: Props) {
    const navigate = useNavigate()
    const { search } = useLocation()
    const [fotoFalhou, setFotoFalhou] = useState(false)

    const subtitulo = subtituloDoTime(time)
    const nomeCompleto = time.naipe === 'misto' ? time.modalidade : `${time.modalidade} ${subtitulo}`
    const sobre = temDado(time.sobre) ? time.sobre! : ''
    const conquistas = (time.conquistas ?? [])
        .filter((c) => temDado(c.competicao) && temDado(c.colocacao))
        .sort((a, b) => (a.ano === null ? 1 : 0) - (b.ano === null ? 1 : 0) || (b.ano ?? 0) - (a.ano ?? 0))
    const treinos = time.treinos.filter(temDado)
    const instagram = temDado(time.instagram) ? time.instagram!.replace(/^@/, '') : undefined
    const linkTreinar = temDado(time.linkTreinar) ? time.linkTreinar : undefined
    const temFoto = temDado(time.foto?.url) && !fotoFalhou
    const temCapa = temDado(time.capa)
    // Every other sport; each links to the same naipe when it has one, and shows a photo of that naipe when there is one.
    const filtroDoNaipe: FiltroNaipes = { masculino: time.naipe === 'masculino', feminino: time.naipe === 'feminino' }
    const outros = agruparPorEsporte(todos)
        .filter((e) => !e.times.some((t) => t.id === time.id))
        .map((e) => ({ esporte: e, alvo: e.times.find((t) => t.naipe === time.naipe) ?? e.times[0], capa: timeDaCapa(e, filtroDoNaipe) }))

    function aoTeclarAba(e: React.KeyboardEvent, indice: number) {
        const passo = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0
        if (!passo) return
        e.preventDefault()
        const alvo = irmaos[(indice + passo + irmaos.length) % irmaos.length]
        navigate({ pathname: `/times/${alvo.id}`, search }, { replace: true })
        requestAnimationFrame(() => document.getElementById(`aba-${alvo.id}`)?.focus())
    }

    return (
        <article className="pb-(--section-y)">
            <div className="container-site pt-6">
                <Link to={{ pathname: '/times', search }} className="inline-flex min-h-(--tap-min) items-center gap-2 font-semibold text-leu-black hover:text-[#C10000]">
                    <IconArrowLeft size={20} stroke={1.5} aria-hidden="true" /> Voltar para os times
                </Link>
            </div>

            <div className="container-site mt-2">
                {/* Cover across the whole column; without one, the escudo on its own colour. */}
                <div
                    className={`relative w-full ${temCapa ? 'aspect-[3/2] sm:aspect-[16/9] leu-md:aspect-[2/1]' : 'aspect-[2/1] sm:aspect-[3/1]'}`}
                    style={{ viewTransitionName: 'time-capa' }}
                >
                    <MidiaTime key={time.id} time={time} prioridade altCapa={`Foto da equipe de ${nomeCompleto}`} altEscudo={`Escudo de ${nomeCompleto}`} />
                </div>
            </div>

            <div className="container-site">
                <div className="max-w-[760px] [&>section]:border-t [&>section]:border-leu-gray-200 [&>section]:py-10">
                    <header className="pb-10">
                        {temCapa && temFoto ? (
                            <div className="relative z-10 -mt-12 ml-4 size-24 border-4 border-white bg-white sm:-mt-16 sm:ml-6 sm:size-32">
                                <img src={time.foto!.url} alt={`Escudo de ${nomeCompleto}`} width={128} height={128} className="block size-full object-cover" onError={() => setFotoFalhou(true)} />
                            </div>
                        ) : null}
                        <h1
                            className={`${temCapa && temFoto ? 'mt-5' : 'mt-8'} mb-0 text-[length:clamp(2.25rem,7vw,3.5rem)] leading-none`}
                            style={{ viewTransitionName: 'time-nome' }}
                            data-transicao-destino
                        >
                            {nomeCompleto}
                        </h1>
                        <p className="m-0 mt-3 text-base text-[#4D483F]">Equipe da Liga das Engenharias da Unicamp</p>
                        {conquistas.length > 0 && <p className="m-0 mt-1 text-sm text-[#4D483F]">{resumo(conquistas.length)}</p>}
                        {irmaos.length > 1 && (
                            <div role="tablist" aria-label="Naipe" className="mt-5 flex w-full max-w-[420px] rounded-full border border-leu-gray-200 bg-leu-gray-100 p-1.5">
                                {irmaos.map((t, i) => {
                                    const ativa = t.id === time.id
                                    return (
                                        <Link
                                            key={t.id}
                                            id={`aba-${t.id}`}
                                            to={{ pathname: `/times/${t.id}`, search }}
                                            replace
                                            role="tab"
                                            aria-selected={ativa}
                                            tabIndex={ativa ? 0 : -1}
                                            onKeyDown={(e) => aoTeclarAba(e, i)}
                                            className={`inline-flex min-h-12 flex-1 items-center justify-center rounded-full px-6 text-base font-bold ${ativa ? 'bg-[#C10000] text-white shadow-sm' : 'text-[#4D483F] hover:text-[#0E0E0E]'}`}
                                        >
                                            {subtituloDoTime(t)}
                                        </Link>
                                    )
                                })}
                            </div>
                        )}
                        {(instagram || linkTreinar) && (
                            <div className="mt-5 flex flex-wrap gap-3">
                                {instagram && (
                                    <Button href={urlInstagram(instagram)} target="_blank" rel="noopener noreferrer">
                                        <IconBrandInstagram size={20} stroke={1.5} aria-hidden="true" /> Instagram
                                        <span className="sr-only"> @{instagram} (abre em nova aba)</span>
                                    </Button>
                                )}
                                {linkTreinar && <Button href={linkTreinar} variante="contorno">Quero treinar</Button>}
                            </div>
                        )}
                    </header>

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
                        {/* One row of thumbnails; it scrolls sideways when it doesn't fit. */}
                        <ul className="-mx-1 my-0 flex snap-x list-none gap-2 overflow-x-auto p-1 pb-3 [scrollbar-width:thin]">
                            {outros.map(({ esporte, alvo, capa }) => (
                                <li key={esporte.chave} className="w-[42%] shrink-0 snap-start sm:w-[28%] leu-md:w-[17%]">
                                    <Link to={{ pathname: `/times/${alvo.id}`, search }} className="group block text-leu-black">
                                        <div className="relative aspect-[4/3]">
                                            <MidiaTime key={capa.id} time={capa} pequena />
                                        </div>
                                        <span className="mt-2 block font-semibold group-hover:text-[#C10000]">{esporte.nome}</span>
                                        <span className="block text-sm text-[#4D483F]">{naipesPorExtenso(esporte)}</span>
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
