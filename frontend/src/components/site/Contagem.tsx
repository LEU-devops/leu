import { useContagem } from '../../hooks/useContagem'
import { formatarNumero } from '../../lib/numeros'

interface PropsParte {
    valor: number
    /** How much of the count is done, from 0 to 1 (useContagem). */
    parte: number
    formatar?: (valor: number) => string
}

/** On its way, a number has the decimals of its final value, so its width stays the same and the unit beside it does not float. */
const umaCasa = new Intl.NumberFormat('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 })
const noCaminho = (valor: number, parte: number, formatar: (valor: number) => string) => (Number.isInteger(valor) ? formatar(Math.round(valor * parte)) : umaCasa.format(valor * parte))

/**
 * A number in the middle of its count. The room of the final number is kept from the start, so nothing around it moves, and
 * screen readers get only the final number.
 */
function NumeroContando({ valor, parte, formatar = formatarNumero }: PropsParte) {
    return (
        <span className="inline-grid">
            <span className="sr-only">{formatar(valor)}</span>
            <span aria-hidden="true" className="invisible [grid-area:1/1]">{formatar(valor)}</span>
            <span aria-hidden="true" className="[grid-area:1/1]">{parte === 1 ? formatar(valor) : noCaminho(valor, parte, formatar)}</span>
        </span>
    )
}

interface Props {
    valor: number
    /** Wait before it starts, in ms, to count one number after the other. */
    atraso?: number
    /** How much of the number has to be on screen, from 0 to 1 (useContagem). */
    visivel?: number
    formatar?: (valor: number) => string
}

/** A number that counts from 0 to its value, once per visit, when it comes on screen. */
export default function Contagem({ valor, atraso, visivel, formatar }: Props) {
    const { ref, parte } = useContagem<HTMLSpanElement>({ atraso, visivel })
    return <span ref={ref} className="inline-grid"><NumeroContando valor={valor} parte={parte} formatar={formatar} /></span>
}
