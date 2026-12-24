/** Name of a competition, in bold; the year or semester in parentheses, "(2026.2)", is not. When it does not fit, the line breaks before the parentheses. */
export default function NomeCompeticao({ nome, className }: { nome: string; className?: string }) {
    const i = nome.indexOf(' (')
    const parenteses = i < 0 ? '' : nome.slice(i + 1)
    const ehAno = /^\(\d{4}(\.\d)?\)$/.test(parenteses)
    return (
        <span className={className}>
            <strong className={parenteses && 'inline-block'}>{parenteses ? nome.slice(0, i) : nome}</strong>
            {parenteses && <> {ehAno ? <span className="inline-block">{parenteses}</span> : <strong className="inline-block">{parenteses}</strong>}</>}
        </span>
    )
}
