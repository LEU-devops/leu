import { useEffect, useRef, useState } from 'react'
import { IconCheck, IconCopy, IconShare2 } from '@tabler/icons-react'
import { Button } from '../../../../components/ui'
import { cx } from '../../../../lib/cx'
import { copiar } from '../../../../lib/copiar'
import { textosJogo } from './textos'

const t = textosJogo.online
const dentro = 'col-start-1 row-start-1 flex items-center justify-center gap-2'

/**
 * The link of the online match, which is the address of the page for who made it: to be seen and copied, with the request to send it. `antes`: over the
 * choice of the atlética, which comes after sending it, in one line on wide screens. Without it, in the middle of the court, while nobody comes.
 */
export default function LinkDaPartida({ antes = false }: { antes?: boolean }) {
    const url = window.location.href
    const campo = useRef<HTMLInputElement>(null)
    /** `jaCopiou` stays: from then on, what is missing is to send it. */
    const [jaCopiou, setJaCopiou] = useState(false)
    const [copiado, setCopiado] = useState(false)

    useEffect(() => {
        if (!copiado) return
        const relogio = window.setTimeout(() => setCopiado(false), 4000)
        return () => window.clearTimeout(relogio)
    }, [copiado])

    const copiarLink = async () => {
        const deu = await copiar(url)
        setCopiado(deu)
        if (deu) setJaCopiou(true)
        // Selected, for who has to copy it by hand.
        else campo.current?.select()
    }

    return (
        <div className={cx('grid gap-3', antes ? '@3xl:grid-cols-[minmax(0,1fr)_minmax(0,2.2fr)] @3xl:items-center @3xl:gap-6' : 'w-[min(36rem,88cqw)]')}>
            <p role="status" className={cx('m-0 max-w-none font-semibold text-balance', antes ? 'text-base' : 'recortado text-[clamp(17px,2.2cqw,22px)]', 'leading-tight')}>{jaCopiou ? t.copiou : antes ? t.envie : t.envieEspera}</p>
            <div className={cx('flex flex-wrap justify-center gap-2', antes && '@lg:flex-nowrap')}>
                {/* One piece with the field where there is room for the two. */}
                <div className="contents @lg:flex @lg:w-full @lg:min-w-0 @lg:rounded-full @lg:border-2 @lg:border-leu-paper @lg:bg-leu-black @lg:p-1">
                    <input ref={campo} readOnly value={url} aria-label={t.link} onFocus={(e) => e.currentTarget.select()} className="min-h-12 w-full min-w-0 rounded-full border-2 border-leu-paper bg-leu-black px-4 text-base text-ellipsis text-leu-paper @lg:min-h-11 @lg:grow @lg:border-0 @lg:pl-5" />
                    <Button onClick={copiarLink} className="grid min-h-12 grow px-4 @lg:min-h-11 @lg:shrink-0 @lg:grow-0 @lg:px-6">
                        {/* The two labels in the same place: the button does not change its size. */}
                        <span className={cx(dentro, copiado && 'invisible')}><IconCopy size={20} stroke={1.8} aria-hidden="true" />{t.copiar}</span>
                        <span className={cx(dentro, !copiado && 'invisible')}><IconCheck size={20} stroke={2.2} aria-hidden="true" />{t.copiado}</span>
                    </Button>
                </div>
                {'share' in navigator && (
                    <Button variante="contornoClaro" onClick={() => navigator.share({ text: t.texto, url }).catch(() => {})} className="min-h-12 shrink-0 grow bg-leu-black px-4 @lg:min-h-13 @lg:grow-0 @lg:px-6">
                        <IconShare2 size={20} stroke={1.8} aria-hidden="true" />{t.enviar}
                    </Button>
                )}
            </div>
        </div>
    )
}
