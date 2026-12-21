/**
 * One rule for "is there something to show?", used across the whole site.
 * No data: empty or whitespace text, text with a placeholder in square brackets ("[Logo]", "[X]"),
 * a "#" link, 0, null/undefined, and lists or objects where nothing inside has data.
 * What has no data is not rendered, and a section left empty disappears.
 */

/** Keys that describe a record without being content (ids, years, kinds, units, ratios). */
const ESTRUTURAIS = new Set(['id', 'tipo', 'cota', 'categoria', 'tipoOutro', 'ordem', 'ano', 'slug', 'destaque', 'naipe', 'publicadoEm', 'data', 'unidade', 'proporcao', 'larguraMax', 'entidade'])

const MARCADOR = /\[[^\]]*\]/

export function temDado(valor: unknown): boolean {
    if (valor === null || valor === undefined) return false
    if (typeof valor === 'string') {
        const texto = valor.trim()
        return texto !== '' && texto !== '#' && !MARCADOR.test(texto)
    }
    if (typeof valor === 'number') return Number.isFinite(valor) && valor !== 0
    if (Array.isArray(valor)) return valor.some(temDado)
    if (typeof valor === 'object') return Object.entries(valor).some(([chave, x]) => !ESTRUTURAIS.has(chave) && temDado(x))
    return Boolean(valor)
}

function limpar(valor: unknown): unknown {
    if (typeof valor === 'string') return temDado(valor) ? valor : ''
    if (Array.isArray(valor)) return valor.map(limpar).filter(temDado)
    if (valor && typeof valor === 'object') return Object.fromEntries(Object.entries(valor).map(([chave, x]) => [chave, limpar(x)]))
    return valor
}

/** Copy of what the API or the mocks returned: placeholder text becomes "" and list items without data are dropped. */
export function limparDados<T>(dados: T): T {
    return limpar(dados) as T
}
