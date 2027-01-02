/** "1:05,2" */
export function formatarTempo(segundos: number): string {
    const decimos = Math.round(segundos * 10)
    const resto = (decimos % 600) / 10
    return `${Math.floor(decimos / 600)}:${resto < 10 ? '0' : ''}${resto.toLocaleString('pt-BR', { minimumFractionDigits: 1 })}`
}
