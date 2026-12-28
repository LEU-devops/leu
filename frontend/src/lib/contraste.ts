function luminancia(hex: string): number {
    const n = parseInt(hex.replace('#', ''), 16)
    const canal = (v: number) => {
        const c = v / 255
        return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
    }
    return 0.2126 * canal((n >> 16) & 255) + 0.7152 * canal((n >> 8) & 255) + 0.0722 * canal(n & 255)
}

export function contraste(a: string, b: string): number {
    const [claro, escuro] = [luminancia(a), luminancia(b)].sort((x, y) => y - x)
    return (claro + 0.05) / (escuro + 0.05)
}

/** White text, or #0A0A0A when the background is too light for 4.5:1 with white. */
export function textoSobre(fundo: string): string {
    return contraste('#FFFFFF', fundo) >= 4.5 ? '#FFFFFF' : '#0A0A0A'
}
