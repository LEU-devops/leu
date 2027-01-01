/** Puts a text in the clipboard. False when the browser does not let it. */
export async function copiar(texto: string): Promise<boolean> {
    try {
        await navigator.clipboard.writeText(texto)
        return true
    } catch {
        // Addresses without https, as the site opened by the Wi-Fi in a test, have no clipboard: the old way, from a field.
        const comFoco = document.activeElement
        const campo = Object.assign(document.createElement('textarea'), { value: texto, readOnly: true })
        campo.style.cssText = 'position:fixed;top:0;left:0;opacity:0;font-size:16px'
        document.body.append(campo)
        campo.select()
        const copiou = document.execCommand('copy')
        campo.remove()
        if (comFoco instanceof HTMLElement) comFoco.focus({ preventScroll: true })
        return copiou
    }
}
