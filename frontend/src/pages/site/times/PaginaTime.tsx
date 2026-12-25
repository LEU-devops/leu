import { IconSend } from '@tabler/icons-react'
import Secao from '../../../components/site/Secao'
import Paragrafos from '../../../components/site/Paragrafos'
import { corpoPagina, textoCorrido, tituloSecao } from '../../../components/site/estilosPagina'
import { Button } from '../../../components/ui'
import { useMediaQuery } from '../../../hooks/useMediaQuery'
import { cx } from '../../../lib/cx'
import { urlDmInstagram } from '../../../lib/formato'
import { temDado } from '../../../lib/temDado'
import type { Time } from '../../../types/site'
import AberturaTime from './AberturaTime'
import ConquistasTime, { ContagemConquistas } from './ConquistasTime'
import FotosTime from './FotosTime'
import OutrosTimes from './OutrosTimes'
import PatrocinadoresTime from './PatrocinadoresTime'
import { agruparPorEsporte } from './esportes'
import { subtituloDoTime } from './naipes'

interface Props {
    time: Time
    /** Every team of the site, for the "Outros times" list. */
    todos: Time[]
}

/** Team page (/times/:id): opening with photo, shield and name, then two columns: the team's sections, split by thin lines, and the contact with the way out to the other teams below it. On small or portrait screens the other teams are a row at the end. The sponsors close the team's sections, right after the trophies when there are no photos; with photos, on landscape screens, they go below the other teams. */
export default function PaginaTime({ time, todos }: Props) {
    const nome = time.naipe === 'misto' ? time.modalidade : `${time.modalidade} ${subtituloDoTime(time)}`
    const sobre = temDado(time.sobre) ? time.sobre! : ''
    const conquistas = (time.conquistas ?? []).filter((c) => temDado(c.competicao) && temDado(c.colocacao))
    const fotos = time.fotos ?? []
    const treinos = time.treinos.map((tr) => [tr.dias, tr.horario, tr.local].filter(temDado).join(', ')).filter(temDado).map((tr) => tr.charAt(0).toLowerCase() + tr.slice(1)).join('; ')
    const patrocinadores = time.patrocinadores ?? []
    const instagram = temDado(time.instagram) ? time.instagram!.replace(/^@/, '') : undefined
    const cheers = temDado(time.cheers) ? time.cheers : undefined
    const linkTreinar = temDado(time.linkTreinar) ? time.linkTreinar : undefined
    // Every other team, one per naipe, with the naipes of a sport side by side.
    const outros = agruparPorEsporte(todos).flatMap((e) => e.times).filter((t) => t.id !== time.id)
    // Rendered in one place or the other, so that the reading and keyboard order is the one on screen.
    const deitada = useMediaQuery('(orientation: landscape)')
    const apoioNoFim = deitada && fotos.length > 0
    const temSecoes = conquistas.length > 0 || fotos.length > 0 || (!apoioNoFim && patrocinadores.length > 0)
    const apoio = patrocinadores.length > 0 && (
        <Secao empilhada titulo="Apoio" id="patrocinadores-time">
            <PatrocinadoresTime patrocinadores={patrocinadores} />
        </Secao>
    )

    return (
        <article>
            <AberturaTime time={time} nome={nome} instagram={instagram} cheers={cheers} />

            <div className={corpoPagina}>
                <div className="grid gap-10 leu-md:grid-cols-[minmax(0,1fr)_320px] leu-md:gap-16">
                    {(sobre || treinos) && (
                        <section aria-labelledby="sobre-time">
                            <h2 id="sobre-time" className={tituloSecao}>Sobre</h2>
                            <div className={cx('mt-4', textoCorrido)}>
                                {sobre && <Paragrafos texto={sobre} className="max-w-none" />}
                                {treinos && <p className="m-0 mt-5 max-w-none first:mt-0"><strong>Treinos:</strong> {treinos}.</p>}
                            </div>
                        </section>
                    )}
                    {(instagram || linkTreinar) && (
                        <section aria-labelledby="contato-time" className="leu-md:col-start-2">
                            <h2 id="contato-time" className={tituloSecao}>Fale com o time</h2>
                            {instagram && <p className="m-0 mt-4 text-leu-gray-700">Quer treinar ou tirar dúvidas? Chame no Instagram.</p>}
                            <div className="mt-5 flex flex-col gap-3 sm:max-leu-md:flex-row">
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

                    {temSecoes && (
                        <div className="grid content-start gap-10 leu-md:gap-16 leu-md:landscape:col-start-1 leu-md:portrait:col-span-full [&>*]:border-t [&>*]:border-leu-gray-200 [&>*]:pt-10 leu-md:[&>*]:pt-16">
                            {conquistas.length > 0 && (
                                <Secao empilhada titulo="Sala de troféus" id="conquistas-time" aoLado={<ContagemConquistas conquistas={conquistas} />}>
                                    <ConquistasTime key={time.id} conquistas={conquistas} />
                                </Secao>
                            )}

                            {fotos.length > 0 && (
                                <Secao empilhada titulo="Fotos" id="fotos-time">
                                    <FotosTime key={time.id} telas={fotos} idTitulo="fotos-time" />
                                </Secao>
                            )}

                            {!apoioNoFim && apoio}
                        </div>
                    )}

                    {(outros.length > 0 || (apoioNoFim && apoio)) && (
                        <div className="grid min-w-0 content-start gap-10 leu-md:landscape:col-start-2 leu-md:portrait:col-span-full">
                            {outros.length > 0 && <OutrosTimes times={outros} />}
                            {apoioNoFim && apoio}
                        </div>
                    )}
                </div>
            </div>
        </article>
    )
}
