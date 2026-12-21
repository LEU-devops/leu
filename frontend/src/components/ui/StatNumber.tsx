import { useContagem } from '../../hooks/useContagem'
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
    /** Counts up from 0 when it enters the screen. */
    contar?: boolean
    className?: string
}

/** Big number with a caption, e.g. "21 anos de história". The number is read before the caption. */
export default function StatNumber({ valor, rotulo, sufixo, fundo = 'claro', destaque, contar = false, className }: Props) {
    const conhecido = valor !== null && valor !== undefined
    const { ref, atual } = useContagem<HTMLParagraphElement>(valor ?? 0, contar)
    const texto = conhecido ? formatarNumero(valor) : '[X]'
    // On red only white passes AA, so no highlight there
    const corValor = fundo === 'vermelho' ? 'text-leu-paper'
        : destaque ? (fundo === 'escuro' ? 'text-leu-red-on-dark' : 'text-leu-red')
        : fundo === 'escuro' ? 'text-leu-paper' : 'text-leu-black'
    const corRotulo = fundo === 'vermelho' ? 'text-leu-paper' : fundo === 'escuro' ? 'text-leu-gray-400' : 'text-leu-gray-700'
    return (
        <div className={cx('m-0 flex flex-col gap-1.5', className)}>
            <p ref={ref} className={cx('m-0 num text-(length:--text-stat) leading-[0.9] font-extrabold', corValor)}>
                {contar && conhecido ? (
                    <>
                        {/* Screen readers get the final number, not the count. */}
                        <span aria-hidden="true">{formatarNumero(atual)}{sufixo}</span>
                        <span className="sr-only">{texto}{sufixo}</span>
                    </>
                ) : <>{texto}{sufixo}</>}
            </p>
            <p className={cx('m-0 num text-lg font-semibold', corRotulo)}>{rotulo}</p>
        </div>
    )
}
