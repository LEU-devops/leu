/** Name of a competition, in bold. A year or semester at the end, "(2026.2)" in the data, shows without the parentheses, not in bold and slightly darker, like the other years. When it does not fit, the line breaks before what was in parentheses. */
export default function NomeCompeticao({ nome, className }: { nome: string; className?: string }) {
    const i = nome.indexOf(' (')
    const parenteses = i < 0 ? '' : nome.slice(i + 1)
    const ehAno = /^\(\d{4}(\.\d)?\)$/.test(parenteses)
    return (
        <span className={className}>
            <strong className={parenteses && 'inline-block'}>{parenteses ? nome.slice(0, i) : nome}</strong>
            {parenteses && <> {ehAno ? <span className="inline-block text-leu-gray-200">{parenteses.slice(1, -1)}</span> : <strong className="inline-block">{parenteses}</strong>}</>}
        </span>
    )
}
