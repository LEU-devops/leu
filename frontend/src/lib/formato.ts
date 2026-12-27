/** "Elétrica" → "Eng. Elétrica" (also accepts "Engenharia Elétrica"). */
export function formatarCurso(curso: string): string {
    const limpo = curso.replace(/^engenharia( de| da| do)?\s+/i, '').trim()
    return `Eng. ${limpo}`
}

/** Instagram profile URL from a handle (with or without @). */
export function urlInstagram(usuario: string): string {
    return `https://www.instagram.com/${usuario.replace(/^@/, '')}/`
}

/** Link that opens a direct message (DM) to an Instagram handle (with or without @). */
export function urlDmInstagram(usuario: string): string {
    return `https://ig.me/m/${usuario.replace(/^@/, '')}`
}

/** Address of a site as people write it: "sigatusca.com.br". */
export function semProtocolo(url: string): string {
    return url.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '')
}
