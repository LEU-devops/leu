import { cx } from '../../lib/cx'
import { formatarNumero } from '../../lib/numeros'
import styles from './StatNumber.module.css'

interface Props {
    /** Number, or null while it is not known (shows "[X]"). */
    valor: number | null | undefined
    rotulo: string
    sufixo?: string
    /** Background it sits on: claro (default), escuro (black/graphite) or vermelho. */
    fundo?: 'claro' | 'escuro' | 'vermelho'
    /** Number in red (not on red backgrounds). */
    destaque?: boolean
    className?: string
}

/** Big number with a caption, e.g. "21 anos de história". The number is read before the caption. */
export default function StatNumber({ valor, rotulo, sufixo, fundo = 'claro', destaque, className }: Props) {
    const texto = valor === null || valor === undefined ? '[X]' : formatarNumero(valor)
    return (
        <div className={cx(styles.stat, fundo !== 'claro' && styles[fundo], destaque && fundo !== 'vermelho' && styles.destaque, className)}>
            <p className={styles.valor}>{texto}{sufixo}</p>
            <p className={styles.rotulo}>{rotulo}</p>
        </div>
    )
}
