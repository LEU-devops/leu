import { useEffect, useRef } from 'react'

/** For rows of links or buttons that scroll sideways on phones: centres the current one whenever `chave` changes. */
export function useItemAtivoVisivel<T extends HTMLElement>(chave: unknown) {
    const ref = useRef<T>(null)
    useEffect(() => {
        const faixa = ref.current
        const ativo = faixa?.querySelector<HTMLElement>('[aria-current="page"], [aria-pressed="true"]')
        if (!faixa || !ativo) return
        faixa.scrollLeft += ativo.getBoundingClientRect().left - faixa.getBoundingClientRect().left - (faixa.clientWidth - ativo.clientWidth) / 2
    }, [chave])
    return ref
}
