import { useEffect, useRef, useState } from 'react'
import { formatarNumero } from '../../lib/numeros'
import { menosMovimento } from '../../lib/rolar'

/** Time from 0 to the value, in ms. */
const DURACAO = 1200

interface Props {
    valor: number
    /** Wait before it starts, in ms, to count one number after the other. */
    atraso?: number
    formatar?: (valor: number) => string
}

/**
 * A number that counts from 0 to its value, slowing down at the end, once per visit, when it comes on screen. The room of
 * the final number is kept from the start, so nothing around it moves, and screen readers get only the final number. With
 * reduced motion it is simply there.
 */
export default function Contagem({ valor, atraso = 0, formatar = formatarNumero }: Props) {
    const ref = useRef<HTMLSpanElement>(null)
    const [parte, setParte] = useState(() => (menosMovimento() || !('IntersectionObserver' in window) ? 1 : 0))
    const parado = useRef(parte === 1)

    useEffect(() => {
        if (!ref.current || parado.current) return
        let quadro = 0
        const observador = new IntersectionObserver(([entrada]) => {
            if (!entrada.isIntersecting) return
            observador.disconnect()
            const inicio = performance.now() + atraso
            const passo = (agora: number) => {
                const tempo = Math.min(Math.max((agora - inicio) / DURACAO, 0), 1)
                setParte(1 - (1 - tempo) ** 2.4)
                if (tempo < 1) quadro = requestAnimationFrame(passo)
                else parado.current = true
            }
            quadro = requestAnimationFrame(passo)
        }, { threshold: 0.6 })
        observador.observe(ref.current)
        return () => {
            observador.disconnect()
            cancelAnimationFrame(quadro)
        }
    }, [atraso])

    return (
        <span ref={ref} className="inline-grid">
            <span className="sr-only">{formatar(valor)}</span>
            <span aria-hidden="true" className="invisible [grid-area:1/1]">{formatar(valor)}</span>
            <span aria-hidden="true" className="[grid-area:1/1]">{parte === 1 ? formatar(valor) : formatar(Math.round(valor * parte))}</span>
        </span>
    )
}
