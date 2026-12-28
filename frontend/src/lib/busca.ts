/** Lowercase and strip accents: "Vôlei" and "volei" compare equal. */
export function normalizar(texto: string): string {
    return texto.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim()
}

/** How many letters have to be typed, erased or changed to go from one word to the other. */
function distancia(a: string, b: string): number {
    let linha = Array.from({ length: b.length + 1 }, (_, j) => j)
    for (let i = 1; i <= a.length; i++) {
        const nova = [i]
        for (let j = 1; j <= b.length; j++) nova[j] = Math.min(linha[j] + 1, nova[j - 1] + 1, linha[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1))
        linha = nova
    }
    return linha[b.length]
}

/** Some word typed is in the text or is almost one of its words: "basqete" and "futebol americano" find "Basquete" and "Futebol". */
export function quaseContem(texto: string, consulta: string): boolean {
    const palavras = normalizar(texto).split(/[^a-z0-9]+/)
    return normalizar(consulta).split(/\s+/).filter((p) => p.length > 2).some((p) => palavras.some((q) => q === p || (q.length > 3 && distancia(p, q) <= (p.length < 6 ? 1 : 2))))
}

/** Every word typed must appear somewhere in the text (accent and case insensitive). */
export function contemTodas(texto: string, consulta: string): boolean {
    const alvo = normalizar(texto)
    return normalizar(consulta).split(/\s+/).filter(Boolean).every((palavra) => alvo.includes(palavra))
}
