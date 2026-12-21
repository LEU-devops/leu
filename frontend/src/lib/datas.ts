const formatoData = new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: 'short', year: 'numeric', timeZone: 'UTC' })

/** "2026-06-10" → "10 de jun. de 2026". Dates without time are read as UTC so they don't shift a day. */
export function formatarData(iso: string): string {
    return formatoData.format(new Date(iso.length === 10 ? `${iso}T00:00:00Z` : iso))
}

export function anoDe(iso: string): number {
    return Number(iso.slice(0, 4))
}

const meses = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro']

/** "2027-10-01" → "1º de outubro de 2027" (without year: "1º de outubro"). */
export function formatarDataLonga(iso: string, comAno = true): string {
    const [ano, mes, dia] = iso.slice(0, 10).split('-').map(Number)
    return `${dia === 1 ? '1º' : dia} de ${meses[mes - 1]}${comAno ? ` de ${ano}` : ''}`
}

/** Date, or "" when there is none. */
export function dataOuMarcador(iso: string | null | undefined): string {
    return iso ? formatarData(iso) : ''
}
