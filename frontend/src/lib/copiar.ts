/** Copies inside the click itself, before another tab takes the focus: the browser refuses to copy from a page without it. */
function copiarNaHora(texto: string): boolean {
    let entregue = false
    const entregar = (e: ClipboardEvent) => {
        if (!e.clipboardData) return
        e.clipboardData.setData('text/plain', texto)
        e.preventDefault()
        entregue = true
    }
    document.addEventListener('copy', entregar, { capture: true })
    try {
        return document.execCommand('copy') && entregue
    } catch {
        return false
    } finally {
        document.removeEventListener('copy', entregar, { capture: true })
    }
}

/** Copies a text. Call it in the click, with nothing to wait for before it. False when the browser does not let it. */
export async function copiar(texto: string): Promise<boolean> {
    if (copiarNaHora(texto)) return true
    try {
        await navigator.clipboard.writeText(texto)
        return true
    } catch {
        return false
    }
}
