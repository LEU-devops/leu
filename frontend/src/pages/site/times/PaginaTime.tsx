import { IconArrowLeft, IconBrandInstagram, IconTrophy } from '@tabler/icons-react'
import { useState, type ReactNode } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { Button } from '../../../components/ui'
import { corMedalha, medalhaDaColocacao } from '../../../lib/conquistas'
import { urlInstagram } from '../../../lib/formato'
import { temDado } from '../../../lib/temDado'
import type { Time } from '../../../types/site'
import IconeDoEsporte from './IconeDoEsporte'
import { agruparPorEsporte, naipesPorExtenso } from './esportes'
import { subtituloDoTime } from './naipes'

interface Props {
    time: Time
    /** All the teams of the same sport (naipes), for the tabs. */
    irmaos: Time[]
    /** Every team of the site, for the "Outros times" card. */
    todos: Time[]
}

const cartao = 'overflow-hidden rounded-lg border border-leu-gray-200 bg-white'
const tituloSecao = 'm-0 mb-4 text-[length:var(--text-h3)]'

function Secao({ titulo, id, children }: { titulo: string; id: string; children: ReactNode }) {
    return (
        <section className={`${cartao} p-6`} aria-labelledby={id}>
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

/** Team page (/times/:id), laid out like a professional profile: cover, photo, header card, section cards, side card. */
export default function PaginaTime({ time, irmaos, todos }: Props) {
    const navigate = useNavigate()
    const { search } = useLocation()
    const [fotoFalhou, setFotoFalhou] = useState(false)
    const [capaFalhou, setCapaFalhou] = useState(false)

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
    const temCapa = temDado(time.capa) && !capaFalhou
    // Every other sport; each links to the same naipe when it has one.
    const outros = agruparPorEsporte(todos)
        .filter((e) => !e.times.some((t) => t.id === time.id))
        .map((e) => ({ esporte: e, alvo: e.times.find((t) => t.naipe === time.naipe) ?? e.times[0] }))

    function aoTeclarAba(e: React.KeyboardEvent, indice: number) {
        const passo = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0
        if (!passo) return
        e.preventDefault()
        const alvo = irmaos[(indice + passo + irmaos.length) % irmaos.length]
        navigate({ pathname: `/times/${alvo.id}`, search }, { replace: true })
        requestAnimationFrame(() => document.getElementById(`aba-${alvo.id}`)?.focus())
    }

    return (
        <article className="container-site py-6 sm:py-10">
            <div className="mx-auto max-w-[1080px]">
                <Link to={{ pathname: '/times', search }} className="mb-4 inline-flex min-h-(--tap-min) items-center gap-2 font-semibold text-leu-black hover:text-[#C10000]">
                    <IconArrowLeft size={20} stroke={1.5} aria-hidden="true" /> Voltar para os times
                </Link>

                <div className="grid items-start gap-4 leu-md:grid-cols-[7fr_3fr]">
                    <div className="grid gap-4">
                        <div className={cartao}>
                            {/* The whole photo is shown (no crop); without a cover, a 4:1 solid red band. */}
                            {temCapa ? (
                                <img src={time.capa} alt="" width={1600} height={1065} className="block h-auto w-full bg-[#8A0000]" onError={() => setCapaFalhou(true)} />
                            ) : (
                                <div className="aspect-[4/1] w-full bg-[#8A0000]" />
                            )}
                            <div className="px-5 pb-5 sm:px-6">
                                <div
                                    className="-mt-12 flex size-24 items-center justify-center overflow-hidden rounded-full border-4 border-white bg-leu-gray-100 text-[#C10000] sm:-mt-16 sm:size-32"
                                    style={{ viewTransitionName: 'time-icone' }}
                                >
                                    {temFoto ? (
                                        <img src={time.foto!.url} alt="" width={128} height={128} className="size-full object-cover" onError={() => setFotoFalhou(true)} />
                                    ) : (
                                        <span aria-hidden="true"><IconeDoEsporte modalidade={time.modalidade} size={56} stroke={1.5} /></span>
                                    )}
                                </div>
                                <h1 className="mt-4 mb-0 font-display text-[28px] leading-tight normal-case [font-stretch:100%]" style={{ viewTransitionName: 'time-nome' }} data-transicao-destino>{nomeCompleto}</h1>
                                <p className="m-0 mt-1 text-base text-[#4D483F]">Equipe da Liga das Engenharias da Unicamp</p>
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
                                    <div className="mt-4 flex flex-wrap gap-3">
                                        {instagram && (
                                            <Button href={urlInstagram(instagram)} target="_blank" rel="noopener noreferrer">
                                                <IconBrandInstagram size={20} stroke={1.5} aria-hidden="true" /> Instagram
                                                <span className="sr-only"> @{instagram} (abre em nova aba)</span>
                                            </Button>
                                        )}
                                        {linkTreinar && <Button href={linkTreinar} variante="contorno">Quero treinar</Button>}
                                    </div>
                                )}
                            </div>
                        </div>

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
                        <aside className={`${cartao} p-6`} aria-labelledby="outros-times">
                            <h2 id="outros-times" className={tituloSecao}>Outros times</h2>
                            <ul className="m-0 grid list-none gap-1 p-0">
                                {outros.map(({ esporte, alvo }) => (
                                    <li key={esporte.chave}>
                                        <Link to={{ pathname: `/times/${alvo.id}`, search }} className="flex min-h-(--tap-min) items-center gap-3 rounded-md text-leu-black hover:text-[#C10000]">
                                            <span className="text-[#C10000]"><IconeDoEsporte modalidade={esporte.nome} size={24} stroke={1.5} /></span>
                                            <span className="grid">
                                                <span className="font-semibold">{esporte.nome}</span>
                                                <span className="text-sm text-[#4D483F]">{naipesPorExtenso(esporte)}</span>
                                            </span>
                                        </Link>
                                    </li>
                                ))}
                            </ul>
                        </aside>
                    )}
                </div>
            </div>
        </article>
    )
}
