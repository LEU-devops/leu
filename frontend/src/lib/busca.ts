/** Lowercase and strip accents: "Vôlei" and "volei" compare equal. */
export function normalizar(texto: string): string {
    return texto.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim()
}

/** Every word typed must appear somewhere in the text (accent and case insensitive). */
export function contemTodas(texto: string, consulta: string): boolean {
    const alvo = normalizar(texto)
    return normalizar(consulta).split(/\s+/).filter(Boolean).every((palavra) => alvo.includes(palavra))
}
