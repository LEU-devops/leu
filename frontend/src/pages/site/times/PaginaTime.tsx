import { IconSend } from '@tabler/icons-react'
import type { ReactNode } from 'react'
import { Button } from '../../../components/ui'
import { urlDmInstagram } from '../../../lib/formato'
import { temDado } from '../../../lib/temDado'
import type { Time } from '../../../types/site'
import AberturaTime from './AberturaTime'
import ConquistasTime from './ConquistasTime'
import OutrosTimes from './OutrosTimes'
import { agruparPorEsporte } from './esportes'
import { subtituloDoTime } from './naipes'

interface Props {
    time: Time
    /** Every team of the site, for the "Outros times" row. */
    todos: Time[]
}

const tituloSecao = 'm-0 text-[length:28px] leu-md:text-[length:32px]'

function Secao({ titulo, id, children }: { titulo: string; id: string; children: ReactNode }) {
    return (
        <section aria-labelledby={id} className="grid gap-6 leu-md:grid-cols-[280px_minmax(0,1fr)] leu-md:gap-12">
            <h2 id={id} className={tituloSecao}>{titulo}</h2>
            <div>{children}</div>
        </section>
    )
}

/** Team page (/times/:id): black opening with photo, shield and name, then sections split by thin lines and a row of the other teams. */
export default function PaginaTime({ time, todos }: Props) {
    const nome = time.naipe === 'misto' ? time.modalidade : `${time.modalidade} ${subtituloDoTime(time)}`
    const sobre = temDado(time.sobre) ? time.sobre! : ''
    const conquistas = (time.conquistas ?? []).filter((c) => temDado(c.competicao) && temDado(c.colocacao))
    const treinos = time.treinos.filter(temDado)
    const patrocinadores = time.patrocinadores ?? []
    const instagram = temDado(time.instagram) ? time.instagram!.replace(/^@/, '') : undefined
    const cheers = temDado(time.cheers) ? time.cheers : undefined
    const linkTreinar = temDado(time.linkTreinar) ? time.linkTreinar : undefined
    // Every other team, one per naipe, with the naipes of a sport side by side.
    const outros = agruparPorEsporte(todos).flatMap((e) => e.times).filter((t) => t.id !== time.id)

    return (
        <article>
            <AberturaTime time={time} nome={nome} instagram={instagram} cheers={cheers} />

            <div className="container-site [&>*]:py-10 leu-md:[&>*]:py-16 [&>*+*]:border-t [&>*+*]:border-leu-gray-200">
                {(sobre || instagram || linkTreinar) && (
                    <div className="grid gap-10 leu-md:grid-cols-[minmax(0,1fr)_320px] leu-md:gap-16">
                        {sobre && (
                            <section aria-labelledby="sobre-time">
                                <h2 id="sobre-time" className={tituloSecao}>Sobre</h2>
                                <p className="m-0 mt-4 max-w-none text-lg leading-[1.6] text-pretty leu-md:text-[22px]">{sobre}</p>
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
                    </div>
                )}

                {conquistas.length > 0 && (
                    <Secao titulo="Conquistas" id="conquistas-time">
                        <ConquistasTime conquistas={conquistas} />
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
                                    <p className="m-0 text-leu-gray-700">{p.area}</p>
                                </li>
                            ))}
                        </ul>
                    </Secao>
                )}

                {outros.length > 0 && <OutrosTimes times={outros} tituloClasse={tituloSecao} />}
            </div>
        </article>
    )
}
