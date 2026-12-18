import { Esqueleto, IconeSetaDiagonal, StatNumber } from '../../../components/ui'
import { textos } from '../../../content/textos'
import { useAsync, type EstadoAsync } from '../../../hooks/useAsync'
import { listarAtleticas, obterNumerosAlcance } from '../../../services/leu'
import type { PropostaParceria } from '../../../types/site'
import FormularioParceria from './FormularioParceria'
import styles from './parceiros.module.css'

const t = textos.parceiros.sejaParceiro

/** Red block: reach numbers, sponsorship tiers, form and media kit. */
export default function SejaParceiro({ proposta }: { proposta: EstadoAsync<PropostaParceria> }) {
    const alcance = useAsync(() => Promise.all([listarAtleticas(), obterNumerosAlcance()]), [])
    const [atleticas, numeros] = alcance.dados ?? [null, null]
    const itens = [
        { rotulo: t.numeros.atleticas, valor: atleticas?.length },
        { rotulo: t.numeros.alunos, valor: numeros?.alunos },
        { rotulo: t.numeros.seguidores, valor: numeros?.seguidoresInstagram },
        { rotulo: t.numeros.tusca, valor: numeros?.pessoasTusca },
    ]
    const cotas = proposta.dados?.cotas ?? []

    return (
        <section id="seja-parceiro" className={`section ${styles.seja} on-dark`} aria-labelledby="seja-titulo">
            <div className="container">
                <p className={styles.sejaRotulo}>{t.rotulo}</p>
                <h2 id="seja-titulo" className={styles.sejaTitulo}>{t.titulo}</h2>

                <ul className={styles.sejaNumeros} aria-busy={alcance.status === 'carregando'}>
                    {itens.map((i) => (
                        <li key={i.rotulo}>
                            {alcance.status === 'carregando' ? (
                                <Esqueleto largura={96} altura={48} sobreEscuro />
                            ) : (
                                <StatNumber valor={i.valor} rotulo={i.rotulo} fundo="vermelho" />
                            )}
                        </li>
                    ))}
                </ul>

                <div className={styles.sejaGrade}>
                    <ul className={styles.cotas} aria-label="Cotas de parceria">
                        {proposta.status === 'carregando' &&
                            Array.from({ length: 3 }, (_, i) => <li key={i} aria-hidden="true"><Esqueleto altura={140} /></li>)}
                        {proposta.status === 'erro' && <li className={styles.cota}>Não foi possível carregar as cotas.</li>}
                        {cotas.map((c) => (
                            <li key={c.id} className={styles.cota}>
                                <h3 className={styles.cotaNome}>{c.nome}</h3>
                                <ul className={styles.cotaLista}>
                                    {c.contrapartidas.map((x, i) => <li key={i}>{x}</li>)}
                                </ul>
                            </li>
                        ))}
                    </ul>

                    <div>
                        <FormularioParceria cotas={cotas} />
                        {proposta.dados?.midiaKitUrl && (
                            <a href={proposta.dados.midiaKitUrl} target="_blank" rel="noopener noreferrer" className={styles.midiaKit}>
                                {t.midiaKit} <IconeSetaDiagonal />
                                <span className="visually-hidden"> (abre em nova aba)</span>
                            </a>
                        )}
                    </div>
                </div>
            </div>
        </section>
    )
}
