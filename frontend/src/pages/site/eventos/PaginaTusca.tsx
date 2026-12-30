import { IconWorld } from '@tabler/icons-react'
import { Button, IconeInstagram } from '../../../components/ui'
import { paginasEventos, type TextoEvento } from '../../../data/paginasEventos'
import { useAsync } from '../../../hooks/useAsync'
import { valeTrofeu } from '../../../lib/conquistas'
import { semProtocolo, urlInstagram } from '../../../lib/formato'
import { listarTimes } from '../../../services/leu'
import { AberturaEvento, CabecalhoEvento, CorpoEvento, OutrosEventos } from './componentes'
import { eventosJson, resumoDeTitulos } from './dados'
import LinhaDoTempo from './LinhaDoTempo'
import SalaDeTrofeus from './SalaDeTrofeus'
import TimesCampeoes from './TimesCampeoes'

/** The four things whoever wants to go looks for: when, where, who organises it and how to get there. A black line opens each one. */
function Respostas({ texto: { quando, onde, organizacao } }: { texto: TextoEvento }) {
    const bloco = 'border-t-2 border-leu-black pt-4'
    const pergunta = 'text-leu-gray-700'
    const resposta = 'm-0 mt-1 text-[24px] leading-tight font-extrabold'
    return (
        <dl className="m-0 mt-8 grid gap-x-8 gap-y-8 sm:grid-cols-2 leu-md:mt-10">
            {quando && (
                <div className={bloco}>
                    <dt className={pergunta}>Quando</dt>
                    <dd className={resposta}>{quando.mes}</dd>
                    {quando.edicoes.map((e) => <dd key={e} className="m-0 mt-1.5 text-lg leading-snug">{e}</dd>)}
                </div>
            )}
            <div className={bloco}>
                <dt className={pergunta}>Onde</dt>
                <dd className={resposta}>{onde}</dd>
            </div>
            <div className={bloco}>
                <dt className={pergunta}>Quem organiza</dt>
                {organizacao.atleticas?.map((a) => (
                    <dd key={a.nome} className="m-0 mt-3 flex items-center gap-4 text-lg leading-snug font-semibold">
                        <img src={a.simbolo} alt="" width={300} height={273} decoding="async" className="block h-16 w-[70px] shrink-0 object-contain" />{a.nome}
                    </dd>
                ))}
            </div>
            <div className={bloco}>
                <dt className={pergunta}>Como ir</dt>
                <dd className={resposta}>Pacote da LEU</dd>
                <dd className="m-0 mt-1.5 text-lg leading-snug">Transporte e alojamento, para atletas e torcida.</dd>
                <dd className="m-0 mt-4"><Button to="/contato?assunto=tusca">Pergunte sobre o pacote</Button></dd>
            </div>
        </dl>
    )
}

/** TUSCA: the trophy room, and the timeline of the results, with the overall placing of each year. */
export default function PaginaTusca() {
    const texto = paginasEventos.tusca
    const times = useAsync(listarTimes, []).dados ?? []
    const { geral, resultados, instagramOficial, siteOficial } = eventosJson.tusca
    const daModalidade = resultados.filter(valeTrofeu)
    const trofeus = [...daModalidade].sort((a, b) => b.ano - a.ano).map((r) => ({ time: r.modalidade, edicao: String(r.ano), colocacao: r.colocacao }))
    return (
        <>
            <CabecalhoEvento nome="TUSCA" capa="tusca" redes={{ instagram: instagramOficial, site: siteOficial }} titulos={resumoDeTitulos(resultados)} />
            <CorpoEvento>
                <AberturaEvento
                    texto={texto}
                    resultados={
                        <>
                            <SalaDeTrofeus trofeus={trofeus} times={times} />
                            <LinhaDoTempo resultados={resultados.map((r) => ({ ...r, escrito: r.modalidade }))} geral={geral} times={times} />
                            <TimesCampeoes evento="na TUSCA" resultados={daModalidade.map((r) => ({ nome: r.modalidade.replace(/ \(.+\)$/, ''), ano: r.ano, colocacao: r.colocacao }))} />
                        </>
                    }
                >
                    <Respostas texto={texto} />
                    <ul aria-label="TUSCA na internet" className="m-0 mt-6 flex list-none flex-wrap gap-x-8 p-0">
                        {[
                            { href: urlInstagram(instagramOficial), texto: `@${instagramOficial}`, icone: <IconeInstagram tamanho={24} /> },
                            { href: siteOficial, texto: semProtocolo(siteOficial), icone: <IconWorld size={24} stroke={1.5} aria-hidden="true" /> },
                        ].map((l) => (
                            <li key={l.href}>
                                <a href={l.href} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-(--tap-min) items-center gap-2 font-semibold hover:text-leu-red">
                                    {l.icone}<span className="underline underline-offset-4">{l.texto}</span><span className="sr-only"> (abre em nova aba)</span>
                                </a>
                            </li>
                        ))}
                    </ul>
                </AberturaEvento>
                <OutrosEventos atual="tusca" />
            </CorpoEvento>
        </>
    )
}
