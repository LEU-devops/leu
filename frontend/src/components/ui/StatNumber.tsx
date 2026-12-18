import { cx } from '../../lib/cx'
import { formatarNumero } from '../../lib/numeros'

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
    // On red only white passes AA, so no highlight there
    const corValor = fundo === 'vermelho' ? 'text-white'
        : destaque ? (fundo === 'escuro' ? 'text-leu-red-on-dark' : 'text-leu-red')
        : fundo === 'escuro' ? 'text-white' : 'text-leu-black'
    const corRotulo = fundo === 'vermelho' ? 'text-white' : fundo === 'escuro' ? 'text-leu-gray-400' : 'text-leu-gray-700'
    return (
        <div className={cx('m-0 flex flex-col gap-1.5', className)}>
            <p className={cx('m-0 font-display text-(length:--text-stat) leading-none', corValor)}>{texto}{sufixo}</p>
            <p className={cx('m-0 text-sm font-semibold', corRotulo)}>{rotulo}</p>
        </div>
    )
}
