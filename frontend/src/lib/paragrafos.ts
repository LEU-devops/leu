/** The paragraphs of a text: a blank line splits them. */
export function separarParagrafos(texto: string): string[] {
    return texto.split(/\n\s*\n/)
}
