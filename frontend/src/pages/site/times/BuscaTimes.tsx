import { IconSearch, IconX } from '@tabler/icons-react'
import { useEffect, useRef } from 'react'

interface Props {
    valor: string
    onMudar: (valor: string) => void
}

/** Search field: filters while typing, Esc clears, "/" focuses it from anywhere on the page. */
export default function BuscaTimes({ valor, onMudar }: Props) {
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
        <div role="search" className="flex w-full items-center rounded-full border border-[#B8B2A7] bg-leu-paper pr-2 pl-4 focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-[#C10000] leu-md:w-[340px]">
            <IconSearch size={20} stroke={1.5} className="shrink-0 text-leu-gray-700" aria-hidden="true" />
            <input
                ref={campo}
                type="search"
                value={valor}
                placeholder="Buscar time ou esporte"
                aria-label="Buscar time ou esporte"
                autoComplete="off"
                className="min-h-(--tap-min) min-w-0 flex-1 appearance-none border-0 bg-transparent px-3 font-body text-base text-leu-black outline-none placeholder:text-leu-gray-700 focus-visible:shadow-none! [&::-webkit-search-cancel-button]:hidden"
                onChange={(e) => onMudar(e.target.value)}
                onKeyDown={(e) => {
                    if (e.key === 'Escape' && valor) {
                        e.preventDefault()
                        onMudar('')
                    }
                }}
            />
            {valor && (
                <button type="button" className="inline-flex min-h-9 cursor-pointer items-center gap-1 rounded-full border-0 bg-transparent px-3 text-sm font-semibold text-leu-black hover:bg-leu-gray-100" onClick={() => { onMudar(''); campo.current?.focus() }}>
                    <IconX size={16} stroke={1.5} aria-hidden="true" />
                    Limpar
                </button>
            )}
        </div>
    )
}
