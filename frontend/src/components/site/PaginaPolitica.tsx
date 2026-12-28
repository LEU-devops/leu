import { IconChevronDown } from '@tabler/icons-react'
import { Children, type ReactNode } from 'react'
import { cx } from '../../lib/cx'
import Hero from './Hero'
import TextoLongo from './TextoLongo'

const link = 'font-semibold text-leu-black underline underline-offset-4 hover:decoration-2'

export interface SecaoPolitica {
    id: string
    titulo: string
    conteudo: ReactNode
}

function Sumario({ secoes, className }: { secoes: SecaoPolitica[]; className?: string }) {
    return (
        <ol className={cx('m-0 list-none p-0', className)}>
            {secoes.map((s, i) => (
                <li key={s.id}>
                    <a href={`#${s.id}`} className="flex min-h-(--tap-min) items-center gap-2 text-base leading-[1.35] text-leu-gray-700 underline-offset-4 hover:text-leu-black hover:underline pointer-fine:min-h-9">
                        <span className="num w-6 shrink-0">{i + 1}.</span>{s.titulo}
                    </a>
                </li>
            ))}
        </ol>
    )
}

/**
 * Page of rules (privacy, cookies): title and date on black, then the numbered sections on white, with their summary
 * beside them on wide screens and closed above them on phones. Same two columns as the footer.
 */
export default function PaginaPolitica({ id, titulo, atualizada, abertura, secoes }: {
    id: string
    titulo: string
    /** Date of the last change, already written out. */
    atualizada: string
    abertura: ReactNode
    secoes: SecaoPolitica[]
}) {
    return (
        <>
            <Hero tom="preto" idTitulo={`hero-${id}`} titulo={titulo} texto={`Última atualização: ${atualizada}.`} />
            <div className="container-site grid py-(--section-y) leu-md:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] leu-md:gap-x-8">
                <nav aria-label="Sumário" className="mb-10 leu-md:mb-0">
                    <details className="group border-y border-leu-gray-200 leu-md:hidden">
                        <summary className="flex min-h-14 cursor-pointer items-center justify-between font-bold">
                            Sumário
                            <IconChevronDown size={20} stroke={2} aria-hidden="true" className="group-open:rotate-180" />
                        </summary>
                        <Sumario secoes={secoes} className="pb-4" />
                    </details>
                    <div className="sticky top-[calc(var(--menu-topo)+32px)] hidden transition-[top] duration-300 ease-leu leu-md:block">
                        <p className="m-0 mb-3 font-bold">Sumário</p>
                        <Sumario secoes={secoes} />
                    </div>
                </nav>
                <div className="min-w-0">
                    <div className="[&>:last-child]:mb-0">{abertura}</div>
                    {secoes.map((s, i) => (
                        <section key={s.id} id={s.id} aria-labelledby={`${s.id}-titulo`} className="mt-10 leu-md:mt-14">
                            <h2 id={`${s.id}-titulo`} className="m-0 mb-4 text-(length:--text-h3)">{i + 1}. {s.titulo}</h2>
                            <div className="[&>:last-child]:mb-0">{s.conteudo}</div>
                        </section>
                    ))}
                </div>
            </div>
        </>
    )
}

export function TextoPolitica({ children }: { children: ReactNode }) {
    return <TextoLongo className="mb-4 max-w-[72ch] text-leu-gray-700">{children}</TextoLongo>
}

export function ListaPolitica({ itens }: { itens: ReactNode[] }) {
    return (
        <ul className="m-0 mb-4 flex max-w-[72ch] list-disc flex-col gap-2 pl-5 text-leu-gray-700 marker:text-leu-gray-400">
            {itens.map((item, i) => <li key={i} className="pl-1"><TextoLongo>{item}</TextoLongo></li>)}
        </ul>
    )
}

/** Link to another site, in a new tab, which only its name says: hidden words inside a justified paragraph would count as part of the line. `solto`: alone in its line (a list, a table), where a finger needs the whole 44px. */
export function LinkExterno({ href, solto, children }: { href: string; solto?: boolean; children: ReactNode }) {
    return <a href={href} target="_blank" rel="noopener noreferrer" aria-label={`${Children.toArray(children).join('')} (abre em nova aba)`} className={cx(link, solto && 'toque')}>{children}</a>
}

/**
 * Table of a policy. On phones each row becomes a block, with the name of the column over each cell; the roles keep it a
 * table to screen readers, which `display: block` would undo.
 */
export function QuadroPolitica({ legenda, colunas, linhas }: { legenda: string; colunas: string[]; linhas: { id: string; celulas: ReactNode[] }[] }) {
    return (
        <table role="table" className="mt-2 mb-6 block w-full border-collapse text-left text-base leading-normal text-leu-gray-700 md:table">
            <caption className="sr-only">{legenda}</caption>
            <thead role="rowgroup" className="max-md:sr-only">
                <tr role="row" className="border-b-2 border-leu-black">
                    {colunas.map((c) => <th key={c} role="columnheader" scope="col" className="py-3 pr-5 align-bottom font-bold text-leu-black last:pr-0">{c}</th>)}
                </tr>
            </thead>
            <tbody role="rowgroup" className="block md:table-row-group">
                {linhas.map((l) => (
                    <tr key={l.id} role="row" className="block border-t border-leu-gray-200 py-4 last:border-b md:table-row md:border-t-0 md:border-b">
                        {l.celulas.map((celula, i) => {
                            const classe = 'block py-1 align-top md:table-cell md:py-4 md:pr-5 md:last:pr-0'
                            const rotulo = <span aria-hidden="true" className="block text-sm font-bold text-leu-black md:hidden">{colunas[i]}</span>
                            return i === 0
                                ? <th key={i} role="rowheader" scope="row" className={cx(classe, 'text-left font-bold text-leu-black md:w-[26%]')}>{celula}</th>
                                : <td key={i} role="cell" className={classe}>{rotulo}{celula}</td>
                        })}
                    </tr>
                ))}
            </tbody>
        </table>
    )
}
