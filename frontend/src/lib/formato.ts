import { formatarNumero } from './numeros'

/** True for values still waiting for the backend, written as "[Apelido]", "[X]"… */
export function ehMarcador(valor: string | null | undefined): boolean {
    return !valor || /^\[.*\]$/.test(valor.trim())
}

/** "Elétrica" → "Eng. Elétrica" (also accepts "Engenharia Elétrica"). */
export function formatarCurso(curso: string): string {
    const limpo = curso.replace(/^engenharia( de| da| do)?\s+/i, '').trim()
    return `Eng. ${limpo}`
}

/** Nickname between quotes: “Apelido”. */
export function entreAspas(texto: string): string {
    return `“${texto}”`
}

/** Formatted number, or "" when there is none (callers check temDado first and render nothing). */
export function numeroOuMarcador(valor: number | null | undefined): string {
    return valor === null || valor === undefined ? '' : formatarNumero(valor)
}

export function formatarPreco(valor: number | null | undefined): string {
    if (valor === null || valor === undefined) return ''
    return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(valor)
}

/** Instagram profile URL from a handle (with or without @). */
export function urlInstagram(usuario: string): string {
    return `https://www.instagram.com/${usuario.replace(/^@/, '')}/`
}
