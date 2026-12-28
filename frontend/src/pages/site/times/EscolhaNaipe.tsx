import { IconX } from '@tabler/icons-react'
import { useLayoutEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import TextoLongo from '../../../components/site/TextoLongo'
import { cliqueSimples } from '../../../lib/transicao'
import type { Time } from '../../../types/site'
import FotoTime from './FotoTime'
import MarcasDeGarra from './MarcasDeGarra'
import type { Esporte } from './esportes'
import { subtituloDoTime } from './naipes'
import { useUmaGarraPorVez } from './umaGarraPorVez'

/** One of the teams to choose from, with the same claw as the cards. */
function Opcao({ time, search }: { time: Time; search: string }) {
    const [indo, setIndo] = useState(false)
    const { rasgado, assumir, eventos } = useUmaGarraPorVez()
    return (
        <Link
            to={{ pathname: `/times/${time.id}`, search }}
            data-tocado={indo ? 'indo' : rasgado ? 'sim' : undefined}
            {...eventos}
            onClick={(e) => { if (cliqueSimples(e)) { assumir(); setIndo(true) } }}
            className="group block rounded-xl text-lg font-bold"
        >
            <span data-transicao="time-foto" className="relative flex flex-col items-center gap-4 overflow-hidden rounded-xl bg-leu-gray-100 px-3 py-5 transition-colors duration-150 group-data-[tocado=indo]:transition-none tocado:bg-leu-red tocado:text-white">
                <MarcasDeGarra className="marca-de-garra fill-leu-red-fundo" />
                <FotoTime time={time} prioridade className="relative size-24 sm:size-32" />
                <span className="relative">{subtituloDoTime(time)}</span>
            </span>
        </Link>
    )
}

interface Props {
    esporte: Esporte
    /** Active search (?q=&naipe=), kept when going to the team. */
    search: string
    onFechar: () => void
}

/**
 * Asks which team of a sport to open when it has more than one naipe. Mounted only while open.
 * Native modal <dialog>: the browser handles Esc, the focus trap and giving the focus back.
 * It opens with the claws of the card (CartaoEsporte): a red sheet over the content is torn in three and the marks open until it is gone.
 * The content is there from the start, so a click does not wait for it.
 */
export default function EscolhaNaipe({ esporte, search, onFechar }: Props) {
    const dialogo = useRef<HTMLDialogElement>(null)

    // Layout effect: on unmount it closes the dialog while still in the page, which gives the focus back.
    useLayoutEffect(() => {
        const d = dialogo.current
        d?.showModal()
        return () => d?.close()
    }, [])

    return (
        <dialog
            ref={dialogo}
            aria-modal="true"
            aria-labelledby="escolha-naipe-titulo"
            // Esc. The `close` event comes too late to wait for: a click right after it would be lost.
            onCancel={(e) => { e.preventDefault(); onFechar() }}
            // The content fills the dialog, so a click on the dialog itself is a click on the backdrop.
            onClick={(e) => { if (e.target === e.currentTarget) onFechar() }}
            className="m-auto w-[min(480px,calc(100vw-32px))] overflow-hidden rounded-xl border-0 bg-leu-paper p-0 text-leu-black backdrop:bg-black/60"
        >
            <span aria-hidden="true" className="pointer-events-none absolute inset-0 z-1 animate-descobrir bg-leu-red motion-reduce:hidden">
                <MarcasDeGarra className="animate-romper [animation-delay:calc(var(--garra)*15ms)] fill-leu-paper stroke-leu-paper [stroke-linejoin:round]" />
            </span>
            <div className="p-5 sm:p-6">
                <div className="flex items-start justify-between gap-4">
                    <div>
                        <h2 id="escolha-naipe-titulo" className="text-[length:var(--text-h3)]!">{esporte.nome}</h2>
                        <TextoLongo className="mt-2 text-leu-gray-700">Qual time você quer ver?</TextoLongo>
                    </div>
                    <button
                        type="button"
                        aria-label="Fechar"
                        onClick={onFechar}
                        className="-mt-2 -mr-2 inline-flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-full border-0 bg-transparent text-leu-black hover:bg-leu-gray-100"
                    >
                        <IconX size={22} stroke={1.5} aria-hidden="true" />
                    </button>
                </div>
                <ul className="m-0 mt-5 grid list-none auto-cols-fr grid-flow-col gap-3 p-0">
                    {esporte.times.map((t) => (
                        <li key={t.id}>
                            <Opcao time={t} search={search} />
                        </li>
                    ))}
                </ul>
            </div>
        </dialog>
    )
}
