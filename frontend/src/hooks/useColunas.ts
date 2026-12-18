import { useSyncExternalStore } from 'react'

/** Breakpoints used by the site (min-width, px). */
export const BREAKPOINTS = { sm: 640, md: 960, lg: 1200 } as const

/**
 * Number of grid columns for the current viewport.
 * `regras` = [min-width, columns] pairs; the largest matching min-width wins.
 * The grid that uses it should take its column count from this value (not from CSS),
 * so layout and logic (e.g. where an expanded panel goes) never disagree.
 */
export function useColunas(padrao: number, regras: [number, number][]): number {
    const ordenadas = [...regras].sort((a, b) => b[0] - a[0])
    const calcular = () => ordenadas.find(([min]) => window.matchMedia(`(min-width: ${min}px)`).matches)?.[1] ?? padrao

    return useSyncExternalStore(
        (avisar) => {
            const consultas = ordenadas.map(([min]) => window.matchMedia(`(min-width: ${min}px)`))
            consultas.forEach((q) => q.addEventListener('change', avisar))
            return () => consultas.forEach((q) => q.removeEventListener('change', avisar))
        },
        calcular,
        () => padrao,
    )
}
