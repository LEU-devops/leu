import { useState } from 'react'
import { Badge, Card, EstadoAsync, EsqueletoCards, Imagem, SectionTitle, listaVazia } from '../../../components/ui'
import { textos } from '../../../content/textos'
import { useAsync } from '../../../hooks/useAsync'
import { anoDe, formatarData } from '../../../lib/datas'
import { numeroOuMarcador } from '../../../lib/formato'
import { temDado } from '../../../lib/temDado'
import { listarAcoesSociais } from '../../../services/leu'
import type { AcaoSocial } from '../../../types/site'

const t = textos.social

function Cards({ acoes }: { acoes: AcaoSocial[] }) {
    return (
        <ul className="m-0 grid list-none gap-5 p-0 sm:grid-cols-2 leu-md:grid-cols-3">
            {acoes.map((a) => (
                <li key={a.id}>
                    <Card comPadding={false} className="h-full">
                        <Imagem imagem={a.foto} proporcao={4 / 3} className="rounded-none" decorativa />
                        <div className="flex flex-col items-start gap-2 px-5 pt-[18px] pb-[22px]">
                            <p className="m-0 text-caption font-semibold text-leu-gray-700"><time dateTime={a.data}>{formatarData(a.data)}</time></p>
                            <h3 className="m-0 text-[19px]">{a.titulo}</h3>
                            {a.resultado && temDado(a.resultado.valor) && <Badge tom="suave">{numeroOuMarcador(a.resultado.valor)} {a.resultado.unidade}</Badge>}
                        </div>
                    </Card>
                </li>
            ))}
        </ul>
    )
}

/** Actions of the latest year with data; earlier years open below on demand. */
export default function AcoesAno() {
    const acoes = useAsync(listarAcoesSociais, [])
    const [verAnteriores, setVerAnteriores] = useState(false)
    if (listaVazia(acoes)) return null

    const lista = acoes.dados ?? []
    const ano = lista.length ? Math.max(...lista.map((a) => anoDe(a.data))) : null
    const doAno = lista.filter((a) => anoDe(a.data) === ano)
    const anteriores = lista.filter((a) => anoDe(a.data) !== ano)
    const anos = [...new Set(anteriores.map((a) => anoDe(a.data)))].sort((a, b) => b - a)

    return (
        <section className="py-(--section-y)" aria-labelledby="acoes-titulo">
            <div className="container-site">
                <SectionTitle id="acoes-titulo">{t.anoAcoes(ano)}</SectionTitle>
                <EstadoAsync estado={acoes} esqueleto={<EsqueletoCards quantidade={3} colunas={[1, 2, 3]} />}>
                    {() => (
                        <>
                            <Cards acoes={doAno} />
                            {anos.length > 0 && (
                                <>
                                    <button
                                        type="button"
                                        className="mt-6 inline-flex min-h-(--tap-min) cursor-pointer items-center border-0 bg-none p-0 font-bold text-leu-red underline underline-offset-4 hover:text-leu-red-hover"
                                        aria-expanded={verAnteriores}
                                        aria-controls="acoes-anteriores"
                                        onClick={() => setVerAnteriores((v) => !v)}
                                    >
                                        {verAnteriores ? t.esconderAnteriores : t.anosAnteriores}
                                    </button>
                                    <div id="acoes-anteriores" hidden={!verAnteriores}>
                                        {anos.map((a) => (
                                            <div key={a} className="mt-8">
                                                <h3 className="m-0 mb-4 text-(length:--text-h3)">{a}</h3>
                                                <Cards acoes={anteriores.filter((x) => anoDe(x.data) === a)} />
                                            </div>
                                        ))}
                                    </div>
                                </>
                            )}
                        </>
                    )}
                </EstadoAsync>
            </div>
        </section>
    )
}
