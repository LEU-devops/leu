import type { Ref } from 'react'
import { Badge, Button, IconeFechar, Imagem } from '../../../components/ui'
import { textos } from '../../../content/textos'
import { entreAspas, formatarCurso } from '../../../lib/formato'
import type { Time } from '../../../types/site'
import { rotuloNaipe } from './naipes'
import styles from './times.module.css'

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
        <div ref={ref} id={id} role="region" aria-labelledby={tituloId} tabIndex={-1} className={styles.painel}>
            <button type="button" className={styles.painelFechar} aria-label={`${t.fechar}: ${time.modalidade} ${rotuloNaipe[time.naipe]}`} onClick={onFechar}>
                <IconeFechar />
            </button>

            <Imagem imagem={time.foto} proporcao={4 / 3} legenda="[Foto do time]" className={styles.painelFoto} />

            <div className={styles.painelInfo}>
                <Badge tom="suave">{rotuloNaipe[time.naipe]}</Badge>
                <h2 id={tituloId} className={styles.painelTitulo}>{time.modalidade}</h2>

                <dl className={styles.painelDados}>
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
                    <div className={styles.painelLargo}>
                        <dt>{t.treinos}</dt>
                        <dd>
                            {time.treinos.length === 0 ? (
                                '[Sem treinos cadastrados]'
                            ) : (
                                <ul className={styles.painelLista}>
                                    {time.treinos.map((tr, i) => (
                                        <li key={i}>{tr.dias} · {tr.horario} · {tr.local}</li>
                                    ))}
                                </ul>
                            )}
                        </dd>
                    </div>
                    {time.competicoes.length > 0 && (
                        <div className={styles.painelLargo}>
                            <dt>{t.competicoes}</dt>
                            <dd>
                                <ul className={styles.painelLista}>
                                    {time.competicoes.map((c, i) => (
                                        <li key={i}><strong>{c.competicao}</strong>: {c.resultado} · {c.ano}</li>
                                    ))}
                                </ul>
                            </dd>
                        </div>
                    )}
                </dl>

                <div className={styles.painelAcoes}>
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
