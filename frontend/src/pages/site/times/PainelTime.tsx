import type { Ref } from 'react'
import { Badge, Button, IconeFechar, Imagem } from '../../../components/ui'
import { textos } from '../../../content/textos'
import { entreAspas, formatarCurso } from '../../../lib/formato'
import type { Time } from '../../../types/site'
import { rotuloNaipe } from './naipes'

const t = textos.times.painel

interface Props {
    id: string
    time: Time
    onFechar: () => void
    ref?: Ref<HTMLDivElement>
}

/** Full-width panel of the open team. Focusable so keyboard users land on it after opening. */
export default function PainelTime({ id, time, onFechar, ref }: Props) {
    const tituloId = `${id}-titulo`
    return (
        <div ref={ref} id={id} role="region" aria-labelledby={tituloId} tabIndex={-1} className="relative box-border grid animate-abrir gap-6 rounded-card border-2 border-leu-red bg-leu-paper p-5 focus:outline-none sm:p-7 leu-md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] leu-md:gap-10 leu-md:p-8">
            <button type="button" className="absolute top-2.5 right-2.5 z-1 inline-flex size-(--tap-min) cursor-pointer items-center justify-center rounded-full border-0 bg-leu-paper text-leu-black hover:bg-leu-gray-100" aria-label={`${t.fechar}: ${time.modalidade} ${rotuloNaipe[time.naipe]}`} onClick={onFechar}>
                <IconeFechar />
            </button>

            <Imagem imagem={time.foto} proporcao={4 / 3} legenda="[Foto do time]" className="self-start" />

            <div className="flex min-w-0 flex-col items-start gap-3">
                <Badge tom="suave">{rotuloNaipe[time.naipe]}</Badge>
                <h2 id={tituloId} className="m-0 text-(length:--text-h2)">{time.modalidade}</h2>

                <dl className="m-0 mt-2 grid w-full gap-x-8 gap-y-[18px] sm:grid-cols-2 [&_dd]:m-0 [&_dt]:m-0 [&_dt]:mb-1 [&_dt]:num [&_dt]:text-label [&_dt]:font-bold [&_dt]:tracking-label [&_dt]:text-leu-red [&_dt]:uppercase">
                    <div>
                        <dt>{t.diretor}</dt>
                        <dd>
                            {time.diretorModalidade
                                ? `${entreAspas(time.diretorModalidade.apelido)} · ${formatarCurso(time.diretorModalidade.curso)}`
                                : '[A definir]'}
                        </dd>
                    </div>
                    <div>
                        <dt>{t.tecnico}</dt>
                        <dd>{time.tecnico ?? '[A definir]'}</dd>
                    </div>
                    <div className="col-span-full">
                        <dt>{t.treinos}</dt>
                        <dd>
                            {time.treinos.length === 0 ? (
                                '[Sem treinos cadastrados]'
                            ) : (
                                <ul className="m-0 grid list-none gap-1 p-0">
                                    {time.treinos.map((tr, i) => (
                                        <li key={i}>{tr.dias} · {tr.horario} · {tr.local}</li>
                                    ))}
                                </ul>
                            )}
                        </dd>
                    </div>
                    {time.competicoes.length > 0 && (
                        <div className="col-span-full">
                            <dt>{t.competicoes}</dt>
                            <dd>
                                <ul className="m-0 grid list-none gap-1 p-0">
                                    {time.competicoes.map((c, i) => (
                                        <li key={i}><strong>{c.competicao}</strong>: {c.resultado} · {c.ano}</li>
                                    ))}
                                </ul>
                            </dd>
                        </div>
                    )}
                </dl>

                <div className="mt-3 flex flex-wrap gap-3">
                    {time.linkTreinar ? <Button href={time.linkTreinar}>{t.treinar}</Button> : <Button disabled title="Link ainda não cadastrado">{t.treinar}</Button>}
                    {time.linkElenco ? (
                        <Button href={time.linkElenco} variante="contorno">{t.elenco}</Button>
                    ) : (
                        <Button variante="contorno" disabled title="Elenco ainda não cadastrado">{t.elenco}</Button>
                    )}
                </div>
            </div>
        </div>
    )
}
