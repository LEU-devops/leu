const formatoData = new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: 'short', year: 'numeric', timeZone: 'UTC' })

/** "2026-06-10" → "10 de jun. de 2026". Dates without time are read as UTC so they don't shift a day. */
export function formatarData(iso: string): string {
    return formatoData.format(new Date(iso.length === 10 ? `${iso}T00:00:00Z` : iso))
}

export function anoDe(iso: string): number {
    return Number(iso.slice(0, 4))
}

/** Date or the "[DATA]" placeholder. */
export function dataOuMarcador(iso: string | null | undefined): string {
    return iso ? formatarData(iso) : '[DATA]'
}
