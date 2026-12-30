import { cx } from '../../lib/cx'
import { formatarNumero } from '../../lib/numeros'
import { temDado } from '../../lib/temDado'

interface Props {
    /** Number; with no data (null, undefined or 0) nothing is rendered. */
    valor: number | null | undefined
    rotulo: string
    prefixo?: string
    sufixo?: string
    /** Background it sits on: claro (default), escuro (black/graphite) or vermelho. */
    fundo?: 'claro' | 'escuro' | 'vermelho'
    /** Number in red (not on red backgrounds). */
    destaque?: boolean
    className?: string
}

/** Big number with a caption, e.g. "21 anos de história". The number is read before the caption. */
export default function StatNumber({ valor, rotulo, prefixo, sufixo, fundo = 'claro', destaque, className }: Props) {
    if (!temDado(valor)) return null
    // On red only white passes AA, so no highlight there
    const corValor = fundo === 'vermelho' ? 'text-leu-paper'
        : destaque ? (fundo === 'escuro' ? 'text-leu-red-on-dark' : 'text-leu-red')
        : fundo === 'escuro' ? 'text-leu-paper' : 'text-leu-black'
    const corRotulo = fundo === 'vermelho' ? 'text-leu-paper' : fundo === 'escuro' ? 'text-leu-gray-400' : 'text-leu-gray-700'
    return (
        <div className={cx('m-0 flex flex-col gap-1.5', className)}>
            <p className={cx('m-0 num text-(length:--text-stat) leading-[0.9] font-extrabold', corValor)}>{prefixo}{formatarNumero(valor!)}{sufixo}</p>
            <p className={cx('m-0 num text-lg leading-tight font-semibold', corRotulo)}>{rotulo}</p>
        </div>
    )
}
