import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Esqueleto, SectionTitle } from '../../../components/ui'
import { textos } from '../../../content/textos'
import { capaPequena, tamanhoCapa } from '../../../data/capasTimes'
import { useAsync } from '../../../hooks/useAsync'
import { ehTitulo, medalhaDaColocacao, type Medalha } from '../../../lib/conquistas'
import { cx } from '../../../lib/cx'
import { temDado } from '../../../lib/temDado'
import { listarTimes } from '../../../services/leu'
import type { ConquistaTime, Time } from '../../../types/site'
import { subtituloDoTime } from '../times/naipes'

const t = textos.home.titulos

interface Resultado {
    time: Time
    conquista: ConquistaTime
    medalha: Medalha
}

const ORDEM_MEDALHA: Record<Medalha, number> = { ouro: 0, prata: 1, bronze: 2 }
const MAXIMO_LISTA = 6

function nomeDoTime(time: Time): string {
    return time.naipe === 'misto' ? time.modalidade : `${time.modalidade} ${subtituloDoTime(time)}`
}

/**
 * Results of the teams (listarTimes) of the most recent year that has any, only the ones with a medal
 * (medalhaDaColocacao), champions first. The highlight is a title of a team with a cover photo, TUSCA first;
 * the list holds up to 6 other teams, one row each: their best placing and where they got it.
 */
function resultadosDoAno(times: Time[]) {
    const todos: Resultado[] = times.flatMap((time) =>
        (time.conquistas ?? [])
            .filter((c) => c.ano !== null && temDado(c.competicao) && temDado(c.colocacao))
            .flatMap((conquista) => {
                const medalha = medalhaDaColocacao(conquista.colocacao)
                return medalha ? [{ time, conquista, medalha }] : []
            }),
    )
    if (todos.length === 0) return null
    const ano = Math.max(...todos.map((r) => r.conquista.ano!))
    const doAno = todos.filter((r) => r.conquista.ano === ano).sort((a, b) => ORDEM_MEDALHA[a.medalha] - ORDEM_MEDALHA[b.medalha])
    const titulosComFoto = doAno.filter((r) => r.medalha === 'ouro' && temDado(r.time.capa))
    const destaque = titulosComFoto.find((r) => /tusca/i.test(r.conquista.competicao)) ?? titulosComFoto[0]
    const lista = [...new Set(doAno.map((r) => r.time.id))].filter((id) => id !== destaque?.time.id).map((id) => {
        const doTime = doAno.filter((r) => r.time.id === id)
        const melhor = doTime[0]
        // The note in brackets ("3º lugar (masculino e feminino)") stays on the team page.
        // Same placing in more than one competition: one row with all of them ("NDU Série C e TUC").
        const onde = doTime.filter((r) => r.medalha === melhor.medalha).map((r) => r.conquista.competicao)
        return { ...melhor, conquista: { ...melhor.conquista, colocacao: melhor.conquista.colocacao.replace(/\s*\(.*\)$/, ''), competicao: new Intl.ListFormat('pt-BR').format(onde) } }
    })
    return { ano, destaque, lista: lista.slice(0, MAXIMO_LISTA) }
}

function Colocacao({ texto, className }: { texto: string; className?: string }) {
    return <span className={cx('font-bold', ehTitulo(texto) ? 'text-leu-red' : 'text-leu-black', className)}>{texto}</span>
}

function Destaque({ resultado }: { resultado: Resultado }) {
    const [falhou, setFalhou] = useState(false)
    const nome = nomeDoTime(resultado.time)
    const [largura, altura] = tamanhoCapa(resultado.time.id).fechada
    return (
        <Link to={`/times/${resultado.time.id}`} className="group block text-leu-black">
            <div className="overflow-hidden bg-leu-black" style={{ aspectRatio: largura / altura }}>
                {!falhou && (
                    <img
                        src={capaPequena(resultado.time.capa!)}
                        alt={`Time de ${nome.toLowerCase()} da LEU`}
                        width={largura}
                        height={altura}
                        loading="lazy"
                        decoding="async"
                        onError={() => setFalhou(true)}
                        className="block size-full object-cover"
                    />
                )}
            </div>
            <div className="mt-5 flex flex-col gap-2">
                <h3 className="m-0 text-(length:--text-title) group-hover:underline group-hover:decoration-2 group-hover:underline-offset-4">{nome}</h3>
                <p className="m-0 text-lg">
                    <Colocacao texto={resultado.conquista.colocacao} />
                    <span className="text-leu-gray-700"> · {resultado.conquista.competicao}</span>
                </p>
            </div>
        </Link>
    )
}

function Lista({ resultados }: { resultados: Resultado[] }) {
    return (
        <ul className="m-0 list-none border-b border-leu-gray-200 p-0">
            {resultados.map((r) => (
                <li key={`${r.time.id}-${r.conquista.competicao}-${r.conquista.colocacao}`} className="border-t border-leu-gray-200">
                    <Link to={`/times/${r.time.id}`} className="group grid grid-cols-[7.5rem_minmax(0,1fr)] gap-x-4 py-4 text-leu-black">
                        <Colocacao texto={r.conquista.colocacao} className="pt-px" />
                        <span className="flex min-w-0 flex-col gap-0.5">
                            <span className="text-lg leading-snug font-bold group-hover:underline group-hover:decoration-2 group-hover:underline-offset-4">{nomeDoTime(r.time)}</span>
                            <span className="text-leu-gray-700">{r.conquista.competicao}</span>
                        </span>
                    </Link>
                </li>
            ))}
        </ul>
    )
}

/** Home: the titles and podiums of the most recent year, from the teams' data. */
export default function TitulosPodios() {
    const times = useAsync(listarTimes, [])
    if (times.status === 'erro') return null
    const dados = times.status === 'ok' ? resultadosDoAno(times.dados) : undefined
    if (dados === null) return null

    return (
        <section className="pt-(--section-y)" aria-labelledby="titulos-titulo" aria-busy={times.status === 'carregando'}>
            <div className="container-site">
                <SectionTitle id="titulos-titulo" subtitulo={dados ? t.subtitulo(dados.ano) : undefined}>{t.titulo}</SectionTitle>
                {!dados ? (
                    <div className="grid gap-10 leu-md:grid-cols-[3fr_2fr] leu-md:gap-14" role="status" aria-label="Carregando">
                        <Esqueleto proporcao={3 / 2} className="rounded-none" />
                        <div className="flex flex-col gap-5">
                            {Array.from({ length: 6 }, (_, i) => <Esqueleto key={i} altura={44} className="rounded-none" />)}
                        </div>
                    </div>
                ) : (
                    <div className={cx('grid gap-10 leu-md:gap-14', dados.destaque && 'leu-md:grid-cols-[3fr_2fr] leu-md:items-start')}>
                        {dados.destaque && <Destaque resultado={dados.destaque} />}
                        {dados.lista.length > 0 && <Lista resultados={dados.lista} />}
                    </div>
                )}
            </div>
        </section>
    )
}
