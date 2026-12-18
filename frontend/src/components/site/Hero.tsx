import type { ReactNode } from 'react'
import { cx } from '../../lib/cx'
import type { Imagem } from '../../types/site'
import { SectionLabel } from '../ui'
import styles from './Hero.module.css'

interface Props {
    tom: 'preto' | 'grafite' | 'vermelho'
    rotulo: ReactNode
    titulo: ReactNode
    texto?: ReactNode
    /** Buttons under the text. */
    acoes?: ReactNode
    /** Content on the right column on desktop (e.g. logo wall). */
    lateral?: ReactNode
    /**
     * Background photo. `null` keeps the space with a caption until the backend sends one;
     * `undefined` means this hero has no photo.
     */
    foto?: Imagem | null
    legendaFoto?: string
    /** id of the h1, for aria-labelledby. */
    idTitulo?: string
}

/** Page opening: label, h1, text, actions; optional background photo and side content. */
export default function Hero({ tom, rotulo, titulo, texto, acoes, lateral, foto, legendaFoto = '[Foto]', idTitulo }: Props) {
    return (
        <section className={cx(styles.hero, styles[tom], 'on-dark')} aria-labelledby={idTitulo}>
            {foto !== undefined && (
                <div className={styles.fundo} aria-hidden={foto ? undefined : true}>
                    {foto ? <img src={foto.url} alt={foto.alt} decoding="async" /> : <div className={styles.semFoto} />}
                </div>
            )}
            {foto === null && <span className={styles.legendaFoto} aria-hidden="true">{legendaFoto}</span>}
            <div className={cx('container', styles.conteudo, lateral ? styles.comLateral : undefined)}>
                <div className={styles.texto}>
                    <SectionLabel sobreEscuro={tom !== 'vermelho'} className={styles.rotulo}>{rotulo}</SectionLabel>
                    <h1 id={idTitulo} className={styles.titulo}>{titulo}</h1>
                    {texto && <p className={styles.paragrafo}>{texto}</p>}
                    {acoes && <div className={styles.acoes}>{acoes}</div>}
                </div>
                {lateral}
            </div>
        </section>
    )
}
