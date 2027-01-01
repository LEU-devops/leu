import { useEffect, useId, useRef, useState } from 'react'
import { IconChevronDown } from '@tabler/icons-react'
import { cx } from '../../../../lib/cx'
import Niveis from './Niveis'
import type { Nivel } from './regras'
import { textosJogo as t } from './textos'

const pilula = 'inline-flex min-h-6 items-center justify-center gap-0.5 rounded-full px-2.5 font-body text-[13px] leading-none font-semibold whitespace-nowrap leu-md:min-h-7.5 leu-md:px-3.5 leu-md:text-[15px] deitado:min-h-6 deitado:px-2 deitado:text-xs'

/** How the match is being played, over whose turn it is, as the pill that was chosen before it. Against the computer (`nivel`), it opens the other two, and the change is for its next flick. */
export default function Modo({ nivel, online, aoMudar }: { nivel: Nivel | null; online: boolean; aoMudar: (nivel: Nivel) => void }) {
    const [aberto, setAberto] = useState(false)
    const caixa = useRef<HTMLDivElement>(null)
    const botao = useRef<HTMLButtonElement>(null)
    const lista = useId()

    useEffect(() => {
        if (!aberto) return
        const fora = (e: PointerEvent) => { if (!caixa.current?.contains(e.target as Node)) setAberto(false) }
        const tecla = (e: KeyboardEvent) => {
            if (e.key !== 'Escape') return
            setAberto(false)
            botao.current?.focus()
        }
        document.addEventListener('pointerdown', fora)
        document.addEventListener('keydown', tecla)
        return () => {
            document.removeEventListener('pointerdown', fora)
            document.removeEventListener('keydown', tecla)
        }
    }, [aberto])

    if (nivel === null) return <span className={cx(pilula, online ? 'bg-leu-red' : 'bg-leu-graphite')}>{online ? t.online.botao : t.dois}</span>
    const nome = t.niveis.find(([id]) => id === nivel)![1]
    return (
        <div ref={caixa} className="relative">
            {/* The room of the finger is taller than the pill. */}
            <button ref={botao} type="button" aria-label={t.trocarNivel(nome)} aria-expanded={aberto} aria-controls={lista} onClick={() => setAberto(!aberto)} className={cx(pilula, 'relative cursor-pointer border-0 bg-leu-paper pr-1.5 text-leu-black transition-colors duration-150 before:absolute before:-inset-x-2 before:-inset-y-2.5 hover:bg-leu-gray-200 leu-md:pr-2 deitado:pr-1')}>
                {nome}<IconChevronDown size={15} stroke={2.4} aria-hidden="true" className={cx('transition-transform duration-150', aberto && 'rotate-180')} />
            </button>
            {aberto && (
                <div id={lista} role="group" aria-label={t.dificuldade} className="absolute top-[calc(100%+0.5rem)] left-1/2 z-4 flex -translate-x-1/2 animate-entrar gap-1.5 rounded-full bg-leu-black p-1.5 outline-2 outline-leu-gray-700 deitado:top-auto deitado:bottom-[calc(100%+0.5rem)] deitado:left-0 deitado:translate-x-0">
                    <Niveis
                        nivel={nivel}
                        aoMudar={(novo) => {
                            aoMudar(novo)
                            setAberto(false)
                            botao.current?.focus({ preventScroll: true })
                        }}
                    />
                </div>
            )}
        </div>
    )
}
