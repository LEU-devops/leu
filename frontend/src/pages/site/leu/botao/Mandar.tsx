import { useEffect, useState } from 'react'
import { IconCheck, IconShare2 } from '@tabler/icons-react'
import { Button } from '../../../../components/ui'
import type { VarianteBotao } from '../../../../components/ui/Button'
import { cx } from '../../../../lib/cx'
import { copiar } from '../../../../lib/copiar'
import { textosJogo } from './textos'

const t = textosJogo.convite
const dentro = 'col-start-1 row-start-1 flex items-center justify-center gap-2'

/** Sends a link of the game with a sentence before it. Phones open their own list of apps and people; computers copy both. */
export default function Mandar({ rotulo, texto, url, className, ...botao }: { rotulo: string; texto: string; url: string; variante?: VarianteBotao; tamanho?: 'md' | 'sm'; className?: string }) {
    const [estado, setEstado] = useState<'pronto' | 'copiado' | 'falhou'>('pronto')
    const copiado = estado === 'copiado'

    useEffect(() => {
        if (!copiado) return
        const relogio = window.setTimeout(() => setEstado('pronto'), 4000)
        return () => window.clearTimeout(relogio)
    }, [copiado])

    const mandar = async () => {
        if ('share' in navigator && window.matchMedia('(pointer: coarse)').matches) {
            try {
                return await navigator.share({ text: texto, url })
            } catch (erro) {
                // Closed without choosing anybody.
                if (erro instanceof DOMException && erro.name === 'AbortError') return
            }
        }
        setEstado(await copiar(`${texto} ${url}`) ? 'copiado' : 'falhou')
    }

    return (
        <>
            {/* The two labels in the same place: the button does not change its size. */}
            <Button {...botao} onClick={mandar} className={cx('grid', className)}>
                <span className={cx(dentro, copiado && 'invisible')}><IconShare2 size={20} stroke={1.8} aria-hidden="true" />{rotulo}</span>
                <span className={cx(dentro, !copiado && 'invisible')}><IconCheck size={20} stroke={2.2} aria-hidden="true" />{t.copiado}</span>
            </Button>
            <span role="status" className="sr-only">{copiado && t.colar}</span>
            {estado === 'falhou' && (
                <label className="order-last grid w-full justify-items-center gap-1 bg-leu-black py-1 text-[15px]">
                    {t.falhou}
                    <input readOnly value={url} onFocus={(e) => e.currentTarget.select()} className="w-full max-w-96 rounded-full border-2 border-leu-gray-400 bg-leu-black px-4 py-2 text-center text-base text-leu-paper" />
                </label>
            )}
        </>
    )
}
