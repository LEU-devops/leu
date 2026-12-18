import type { Ref } from 'react'
import { IconeMais, IconeMenos, Imagem } from '../../../components/ui'
import { cx } from '../../../lib/cx'
import type { Time } from '../../../types/site'
import { rotuloNaipe } from './naipes'
import styles from './times.module.css'

interface Props {
    time: Time
    aberto: boolean
    idPainel: string
    onAlternar: () => void
    ref?: Ref<HTMLButtonElement>
}

/** Team card: photo, modality, naipe and a +/− icon. The whole card is the toggle button. */
export default function CardTime({ time, aberto, idPainel, onAlternar, ref }: Props) {
    return (
        <button
            ref={ref}
            type="button"
            className={cx(styles.card, aberto && styles.cardAberto)}
            aria-expanded={aberto}
            aria-controls={aberto ? idPainel : undefined}
            onClick={onAlternar}
        >
            <Imagem imagem={time.foto} proporcao={4 / 3} legenda="[Foto do time]" className={styles.cardFoto} decorativa />
            <span className={styles.cardTexto}>
                <span className={styles.cardModalidade}>{time.modalidade}</span>
                <span className={styles.cardNaipe}>{rotuloNaipe[time.naipe]}</span>
            </span>
            <span className={styles.cardIcone} aria-hidden="true">{aberto ? <IconeMenos /> : <IconeMais />}</span>
        </button>
    )
}
