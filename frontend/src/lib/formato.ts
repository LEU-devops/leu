/** "Elétrica" → "Eng. Elétrica" (also accepts "Engenharia Elétrica"). */
export function formatarCurso(curso: string): string {
    const limpo = curso.replace(/^engenharia( de| da| do)?\s+/i, '').trim()
    return `Eng. ${limpo}`
}

/** Instagram profile URL from a handle (with or without @). */
export function urlInstagram(usuario: string): string {
    return `https://www.instagram.com/${usuario.replace(/^@/, '')}/`
}
