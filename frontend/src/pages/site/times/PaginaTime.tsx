import { IconSend } from '@tabler/icons-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import TextoLongo from '../../../components/site/TextoLongo'
import Secao from '../../../components/site/Secao'
import Paragrafos from '../../../components/site/Paragrafos'
import { corpoPagina, textoCorrido, tituloSecao } from '../../../components/site/estilosPagina'
import { Button } from '../../../components/ui'
import { textosMensagem } from '../../../content/mensagemParaTime'
import { useMediaQuery } from '../../../hooks/useMediaQuery'
import { cx } from '../../../lib/cx'
import { temDado } from '../../../lib/temDado'
import type { Time } from '../../../types/site'
import AberturaTime from './AberturaTime'
import ConquistasTime, { ContagemConquistas } from './ConquistasTime'
import FotosTime from './FotosTime'
import MensagemParaTime from './MensagemParaTime'
import OutrosTimes from './OutrosTimes'
import PatrocinadoresTime from './PatrocinadoresTime'
import { agruparPorEsporte } from './esportes'
import { nomeDoTime } from './naipes'
import { useMensagemParaTime } from './useMensagemParaTime'

/** Up to this many sponsors fit below the other teams, in the right column. */
const MAXIMO_AO_LADO = 2

interface Props {
    time: Time
    /** Every team of the site, for the "Outros times" list. */
    todos: Time[]
}

/** Team page (/times/:id): opening with photo, shield and name, then two columns: the team's sections, split by thin lines, and the contact with the way out to the other teams below it. On small or portrait screens the other teams are a row at the end. With two columns, one or two sponsors go below the other teams and three or more are a row across the page, so that neither column ends much before the other. On small landscape screens they go below the other teams when there are photos; everywhere else they close the team's sections. */
export default function PaginaTime({ time, todos }: Props) {
    const nome = nomeDoTime(time)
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
    // Two columns: the contact and the other teams share the right one, one right below the other, whatever the height of "Sobre".
    const lateral = useMediaQuery('(min-width: 60rem) and (orientation: landscape)')
    const apoioEmFaixa = lateral && patrocinadores.length > MAXIMO_AO_LADO
    const apoioNoFim = lateral ? !apoioEmFaixa : deitada && fotos.length > 0
    const temSecoes = conquistas.length > 0 || (!lateral && (fotos.length > 0 || (!apoioNoFim && patrocinadores.length > 0)))
    const apoio = patrocinadores.length > 0 && (
        <Secao empilhada={!apoioEmFaixa} titulo="Apoio" id="patrocinadores-time">
            <PatrocinadoresTime patrocinadores={patrocinadores} lugar={apoioEmFaixa ? 'faixa' : lateral ? 'lado' : undefined} />
        </Secao>
    )

    const secaoFotos = fotos.length > 0 && (
        <Secao empilhada titulo="Fotos" id="fotos-time">
            <FotosTime key={time.id} telas={fotos} idTitulo="fotos-time" />
        </Secao>
    )

    // Here and not in the contact, which changes place when the screen turns: the window and what was written stay.
    const mensagem = useMensagemParaTime({ id: time.id, nome })
    const [escrevendo, setEscrevendo] = useState(false)
    /** The form opens with the name of the team and, if it was picked, the reason (ContatoPage). */
    const paraContato = `/contato?${new URLSearchParams({ assunto: 'time', time: nome, ...(mensagem.assunto.motivo && { ...mensagem.assunto }) })}`
    const contato = (
        <section aria-labelledby="contato-time" className={lateral ? undefined : 'leu-md:col-start-2'}>
            <h2 id="contato-time" className={tituloSecao}>Fale com o time</h2>
            <TextoLongo className="mt-4 text-leu-gray-700">{instagram ? 'Quer treinar ou tirar dúvidas? Chame no Instagram.' : 'Quer treinar ou tirar dúvidas? Escreva para a LEU.'}</TextoLongo>
            <div className="mt-5 flex flex-col gap-3 sm:max-leu-md:flex-row">
                {instagram && (
                    <Button aria-haspopup="dialog" onClick={() => { mensagem.aoAbrir(); setEscrevendo(true) }}>
                        <IconSend size={20} stroke={1.5} aria-hidden="true" /> {textosMensagem.botao}
                    </Button>
                )}
                {linkTreinar && <Button href={linkTreinar} variante="contorno">Quero treinar</Button>}
                {!instagram && <Button to={paraContato}>Ir para o Contato</Button>}
            </div>
            {instagram && <p className="m-0 mt-3 text-base text-leu-gray-700">Não usa Instagram? <Link to={paraContato} className="toque font-semibold text-leu-black underline underline-offset-4 hover:text-leu-red">Escreva pelo site</Link>.</p>}
        </section>
    )

    return (
        <article>
            <AberturaTime time={time} nome={nome} instagram={instagram} cheers={cheers} />

            <div className={corpoPagina}>
                <div className="grid gap-10 leu-md:grid-cols-[minmax(0,1fr)_320px] leu-md:gap-16 leu-md:landscape:grid-rows-[auto_1fr]">
                    {(sobre || treinos) && (
                        <section aria-labelledby="sobre-time">
                            <h2 id="sobre-time" className={tituloSecao}>Sobre</h2>
                            <div className={cx('mt-4', textoCorrido)}>
                                {sobre && <Paragrafos texto={sobre} className="max-w-none" />}
                                {treinos && <TextoLongo className="mt-5 max-w-none first:mt-0"><strong>Treinos:</strong> {treinos}.</TextoLongo>}
                            </div>
                        </section>
                    )}
                    {!lateral && contato}

                    {temSecoes && (
                        <div className="grid content-start gap-10 leu-md:gap-16 leu-md:landscape:col-start-1 leu-md:portrait:col-span-full [&>*]:border-t [&>*]:border-leu-gray-200 [&>*]:pt-10 leu-md:[&>*]:pt-16">
                            {conquistas.length > 0 && (
                                <Secao empilhada titulo="Sala de troféus" id="conquistas-time" aoLado={<ContagemConquistas conquistas={conquistas} />}>
                                    <ConquistasTime key={time.id} conquistas={conquistas} feminino={time.naipe === 'feminino'} />
                                </Secao>
                            )}

                            {!lateral && secaoFotos}

                            {!apoioNoFim && !apoioEmFaixa && apoio}
                        </div>
                    )}

                    {(outros.length > 0 || (apoioNoFim && apoio) || (lateral && contato)) && (
                        <div className="grid min-w-0 content-start gap-10 leu-md:landscape:flex leu-md:landscape:flex-col leu-md:landscape:col-start-2 leu-md:landscape:row-span-2 leu-md:landscape:row-start-1 leu-md:portrait:col-span-full">
                            {lateral && contato}
                            {outros.length > 0 && <OutrosTimes times={outros} />}
                            {apoioNoFim && apoio}
                        </div>
                    )}

                    {/* Below both columns, from one edge to the other. The photos are the biggest thing of the page. */}
                    {apoioEmFaixa && <div className="col-span-full min-w-0 border-t border-leu-gray-200 pt-16">{apoio}</div>}
                    {lateral && secaoFotos && <div className="col-span-full min-w-0 border-t border-leu-gray-200 pt-16">{secaoFotos}</div>}
                </div>
            </div>

            {escrevendo && instagram && <MensagemParaTime time={{ id: time.id, nome }} instagram={instagram} mensagem={mensagem} paraContato={paraContato} onFechar={() => setEscrevendo(false)} />}
        </article>
    )
}
