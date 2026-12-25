import { IconSearch, IconX } from '@tabler/icons-react'
import { useEffect, useRef } from 'react'
import type { FiltroNaipes } from './esportes'

interface Props {
    valor: string
    onMudar: (valor: string) => void
    filtro: FiltroNaipes
    onAlternar: (naipe: 'masculino' | 'feminino') => void
}

const alternar = 'inline-flex h-11 min-w-0 flex-1 cursor-pointer items-center justify-center rounded-md border-0 bg-transparent px-4 font-body text-sm font-semibold text-leu-black transition-colors duration-150 hover:bg-leu-gray-100 aria-pressed:bg-leu-black aria-pressed:text-leu-paper sm:flex-none'

/** One bar: search field, "/" hint, clear button and the two naipe toggles. Filters while typing; Esc clears; "/" focuses it. */
export default function BarraBusca({ valor, onMudar, filtro, onAlternar }: Props) {
    const campo = useRef<HTMLInputElement>(null)

    useEffect(() => {
        function aoTeclar(e: KeyboardEvent) {
            if (e.key !== '/' || e.ctrlKey || e.metaKey || e.altKey) return
            const alvo = e.target as HTMLElement | null
            if (alvo && (alvo.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(alvo.tagName))) return
            if (document.querySelector('[aria-modal="true"]')) return
            e.preventDefault()
            campo.current?.focus()
        }
        document.addEventListener('keydown', aoTeclar)
        return () => document.removeEventListener('keydown', aoTeclar)
    }, [])

    return (
        <div role="search" className="flex flex-col rounded-md border border-leu-gray-400 bg-white focus-within:outline-2 focus-within:outline-leu-red sm:h-[52px] sm:flex-row sm:items-center">
            <div className="flex h-[52px] min-w-0 shrink-0 items-center pr-2 pl-4 sm:flex-1">
                <IconSearch size={20} stroke={1.5} className="shrink-0 text-leu-gray-700" aria-hidden="true" />
                <input
                    ref={campo}
                    type="search"
                    value={valor}
                    placeholder="Buscar modalidade ou time"
                    aria-label="Buscar modalidade ou time"
                    autoComplete="off"
                    className="h-full min-w-0 flex-1 appearance-none border-0 bg-transparent px-3 font-body text-base text-leu-black outline-none placeholder:text-leu-gray-700 focus-visible:shadow-none! [&::-webkit-search-cancel-button]:hidden"
                    onChange={(e) => onMudar(e.target.value)}
                    onKeyDown={(e) => {
                        if (e.key === 'Escape' && valor) {
                            e.preventDefault()
                            onMudar('')
                        }
                    }}
                />
                {valor ? (
                    <button type="button" className="inline-flex h-9 cursor-pointer items-center gap-1 rounded-md border-0 bg-transparent px-3 text-sm font-semibold text-leu-black hover:bg-leu-gray-100" onClick={() => { onMudar(''); campo.current?.focus() }}>
                        <IconX size={16} stroke={1.5} aria-hidden="true" />
                        Limpar
                    </button>
                ) : null}
            </div>
            <span className="hidden h-7 w-px bg-leu-gray-400 sm:block" aria-hidden="true" />
            <div className="flex gap-2 border-t border-leu-gray-400 p-1 sm:border-t-0 sm:py-0 sm:pr-1 sm:pl-2" role="group" aria-label="Naipe">
                <button type="button" aria-pressed={filtro.masculino} className={alternar} onClick={() => onAlternar('masculino')}>Masculino</button>
                <button type="button" aria-pressed={filtro.feminino} className={alternar} onClick={() => onAlternar('feminino')}>Feminino</button>
            </div>
        </div>
    )
}
