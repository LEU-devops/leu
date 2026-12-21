/** Champion or 1st place (not "vice"): the placings that get the trophy. */
export function ehTitulo(colocacao: string): boolean {
    return /^(campe|1[ºo°]|primeir)/i.test(colocacao.trim())
}

/** Groups by year, newest first. */
export function porAno<T extends { ano: number }>(itens: T[]): [number, T[]][] {
    const anos = new Map<number, T[]>()
    for (const item of itens) anos.set(item.ano, [...(anos.get(item.ano) ?? []), item])
    return [...anos.entries()].sort((a, b) => b[0] - a[0])
}
