import { useState } from 'react'
import { Badge, Card, EstadoAsync, EsqueletoCards, Imagem, SectionTitle, listaVazia } from '../../../components/ui'
import { textos } from '../../../content/textos'
import { useAsync } from '../../../hooks/useAsync'
import { anoDe, formatarData } from '../../../lib/datas'
import { numeroOuMarcador } from '../../../lib/formato'
import { listarAcoesSociais } from '../../../services/leu'
import type { AcaoSocial } from '../../../types/site'
import styles from './social.module.css'

const t = textos.social

function Cards({ acoes }: { acoes: AcaoSocial[] }) {
    return (
        <ul className={styles.acoes}>
            {acoes.map((a) => (
                <li key={a.id}>
                    <Card comPadding={false} className={styles.acao}>
                        <Imagem imagem={a.foto} proporcao={4 / 3} legenda="[Foto da ação]" className={styles.acaoFoto} decorativa />
                        <div className={styles.acaoTexto}>
                            <p className={styles.acaoData}><time dateTime={a.data}>{formatarData(a.data)}</time></p>
                            <h3 className={styles.acaoTitulo}>{a.titulo}</h3>
                            {a.resultado && <Badge tom="suave">{numeroOuMarcador(a.resultado.valor)} {a.resultado.unidade}</Badge>}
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
        <section className="section" aria-labelledby="acoes-titulo">
            <div className="container">
                <SectionTitle id="acoes-titulo" rotulo="Ações sociais">{t.anoAcoes(ano)}</SectionTitle>
                <EstadoAsync estado={acoes} esqueleto={<EsqueletoCards quantidade={3} colunas={[1, 2, 3]} />}>
                    {() => (
                        <>
                            <Cards acoes={doAno} />
                            {anos.length > 0 && (
                                <>
                                    <button
                                        type="button"
                                        className={styles.linkBotao}
                                        aria-expanded={verAnteriores}
                                        aria-controls="acoes-anteriores"
                                        onClick={() => setVerAnteriores((v) => !v)}
                                    >
                                        {verAnteriores ? t.esconderAnteriores : t.anosAnteriores}
                                    </button>
                                    <div id="acoes-anteriores" hidden={!verAnteriores}>
                                        {anos.map((a) => (
                                            <div key={a} className={styles.anoAnterior}>
                                                <h3 className={styles.anoTitulo}>{a}</h3>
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
