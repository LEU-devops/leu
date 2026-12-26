import Secao from '../../../components/site/Secao'
import Paragrafos from '../../../components/site/Paragrafos'
import { corpoPagina, textoCorrido, tituloSecao } from '../../../components/site/estilosPagina'
import { Button } from '../../../components/ui'
import { creditosFotos } from '../../../data/fotosTimes'
import { useMediaQuery } from '../../../hooks/useMediaQuery'
import { cx } from '../../../lib/cx'
import { urlInstagram } from '../../../lib/formato'
import { temDado } from '../../../lib/temDado'
import type { Time } from '../../../types/site'
import AberturaTime from './AberturaTime'
import ConquistasTime, { ContagemConquistas } from './ConquistasTime'
import FotosTime from './FotosTime'
import OutrosTimes from './OutrosTimes'
import PatrocinadoresTime from './PatrocinadoresTime'
import { agruparPorEsporte } from './esportes'
import { nomeDoTime } from './naipes'

interface Props {
    time: Time
    /** Every team of the site, for the "Outros times" list. */
    todos: Time[]
}

const externo = { target: '_blank', rel: 'noopener noreferrer' } as const

/**
 * Team page (/times/:id): opening with photo, shield, name and the button to talk to the team, then two columns. On the
 * left, about, trophies and photos, split by thin lines. On the right, how to train, which follows the scroll, with the
 * sponsors below it. On small or portrait screens how to train comes first and the sponsors close the sections. The other
 * teams are a row at the end.
 */
export default function PaginaTime({ time, todos }: Props) {
    const nome = nomeDoTime(time)
    const sobre = temDado(time.sobre) ? time.sobre! : ''
    const conquistas = (time.conquistas ?? []).filter((c) => temDado(c.competicao) && temDado(c.colocacao))
    const fotos = time.fotos ?? []
    const credito = creditosFotos[time.id]
    const treinos = time.treinos.map((tr) => [tr.dias, tr.horario, tr.local].filter(temDado).join(', ')).filter(temDado)
    const patrocinadores = time.patrocinadores ?? []
    const instagram = temDado(time.instagram) ? time.instagram!.replace(/^@/, '') : undefined
    const cheers = temDado(time.cheers) ? time.cheers : undefined
    const linkTreinar = temDado(time.linkTreinar) ? time.linkTreinar : undefined
    // Every other team, one per naipe, with the naipes of a sport side by side.
    const outros = agruparPorEsporte(todos).flatMap((e) => e.times).filter((t) => t.id !== time.id)
    // Rendered in one place or the other, so that the reading and keyboard order is the one on screen.
    const deitada = useMediaQuery('(min-width: 60rem) and (orientation: landscape)')
    const apoio = patrocinadores.length > 0 && (
        <Secao empilhada titulo="Apoio" id="patrocinadores-time">
            <PatrocinadoresTime patrocinadores={patrocinadores} />
        </Secao>
    )
    const temSecoes = conquistas.length > 0 || fotos.length > 0 || (!deitada && Boolean(apoio))

    return (
        <article>
            <AberturaTime time={time} nome={nome} instagram={instagram} cheers={cheers} />

            <div className={corpoPagina}>
                <div className="grid gap-10 leu-md:grid-cols-[minmax(0,1fr)_320px] leu-md:gap-16">
                    <div className="leu-md:col-start-2 leu-md:row-start-1 leu-md:landscape:row-span-2">
                        <div className="grid gap-10 leu-md:landscape:sticky leu-md:landscape:top-[calc(var(--header-h)+32px)]">
                            <section aria-labelledby="treinar-time">
                                <h2 id="treinar-time" className={tituloSecao}>Como treinar</h2>
                                <p className="m-0 mt-4">O time recebe estudantes de todas as engenharias, de Campinas e de Limeira.</p>
                                {treinos.length > 0
                                    ? treinos.map((t) => <p key={t} className="m-0 mt-3"><strong>Treinos:</strong> {t.charAt(0).toLowerCase() + t.slice(1)}.</p>)
                                    : instagram && <p className="m-0 mt-3">Para saber os dias e horários dos treinos, chame o time no Instagram.</p>}
                                {instagram && (
                                    <a href={urlInstagram(instagram)} {...externo} className="mt-3 inline-flex min-h-(--tap-min) items-center font-bold text-leu-red underline decoration-2 underline-offset-4 hover:decoration-4">
                                        @{instagram}<span className="sr-only"> (abre em nova aba)</span>
                                    </a>
                                )}
                                {linkTreinar && <Button href={linkTreinar} variante="contorno" className="mt-3">Quero treinar</Button>}
                            </section>
                            {deitada && apoio}
                        </div>
                    </div>

                    {sobre && (
                        <section aria-labelledby="sobre-time" className="max-leu-md:border-t max-leu-md:border-leu-gray-200 max-leu-md:pt-10 leu-md:col-start-1 leu-md:row-start-1">
                            <h2 id="sobre-time" className={tituloSecao}>Sobre</h2>
                            <div className={cx('mt-4', textoCorrido)}>
                                <Paragrafos texto={sobre} />
                            </div>
                        </section>
                    )}

                    {temSecoes && (
                        <div className="grid min-w-0 content-start gap-10 leu-md:gap-16 leu-md:landscape:col-start-1 leu-md:portrait:col-span-full [&>*]:border-t [&>*]:border-leu-gray-200 [&>*]:pt-10 leu-md:[&>*]:pt-16">
                            {conquistas.length > 0 && (
                                <Secao empilhada titulo="Sala de troféus" id="conquistas-time" aoLado={<ContagemConquistas conquistas={conquistas} />}>
                                    <ConquistasTime key={time.id} conquistas={conquistas} />
                                </Secao>
                            )}

                            {fotos.length > 0 && (
                                <Secao empilhada titulo="Fotos" id="fotos-time">
                                    <FotosTime key={time.id} telas={fotos} idTitulo="fotos-time" />
                                    {credito && (
                                        <p className="m-0 mt-3 text-sm text-leu-gray-700">
                                            Fotos do Media Day {credito.ano}: <a href={urlInstagram(credito.perfil)} {...externo} className="toque underline underline-offset-4 hover:text-leu-red">@{credito.perfil}<span className="sr-only"> (abre em nova aba)</span></a>
                                        </p>
                                    )}
                                </Secao>
                            )}

                            {!deitada && apoio}
                        </div>
                    )}
                </div>

                {outros.length > 0 && <OutrosTimes times={outros} />}
            </div>
        </article>
    )
}
