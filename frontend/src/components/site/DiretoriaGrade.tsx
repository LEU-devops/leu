import type { CSSProperties } from 'react'
import { entreAspas, formatarCurso } from '../../lib/formato'
import type { Diretoria } from '../../types/site'
import { Imagem } from '../ui'

interface Props {
    diretorias: Diretoria[]
    /** Columns on mobile / tablet / desktop, e.g. [2, 4, 7]. */
    colunas: [number, number, number]
    /** Heading level of each board name. */
    nivel?: 3 | 4
}

/*
 * Each board spans one column per member; dense flow lets later boards fill the gaps so rows
 * close without holes. Columns come from --cols-*; each board's span from --n-*. The inner grid
 * uses the same column gap as the outer one, so all photos have the same width.
 */

/**
 * Members grouped by board. Each board has a red line on top with its name and its members
 * side by side: square photo, nickname between quotes, "Eng. [Curso]". Never the real name.
 */
export default function DiretoriaGrade({ diretorias, colunas: [sm, md, lg], nivel = 3 }: Props) {
    const Titulo = `h${nivel}` as const
    return (
        <ul className="m-0 grid list-none grid-flow-dense grid-cols-[repeat(var(--cols-sm),minmax(0,1fr))] gap-x-4 gap-y-10 p-0 sm:grid-cols-[repeat(var(--cols-md),minmax(0,1fr))] sm:gap-x-5 leu-md:grid-cols-[repeat(var(--cols-lg),minmax(0,1fr))]" style={{ '--cols-sm': sm, '--cols-md': md, '--cols-lg': lg } as CSSProperties}>
            {diretorias.map((d) => {
                const n = Math.max(d.membros.length, 1)
                const span = { '--n-sm': Math.min(n, sm), '--n-md': Math.min(n, md), '--n-lg': Math.min(n, lg) } as CSSProperties
                return (
                    <li key={d.id} className="col-span-(--n-sm) min-w-0 sm:col-span-(--n-md) leu-md:col-span-(--n-lg)" style={span}>
                        <Titulo id={`dir-${d.id}`} className="m-0 mb-4 border-t-3 border-t-[color:var(--acento,var(--red))] pt-3 font-body text-label leading-[1.3] font-bold tracking-label text-leu-black uppercase">{d.nome}</Titulo>
                        <ul className="m-0 grid list-none grid-cols-[repeat(var(--n-sm),minmax(0,1fr))] gap-x-4 gap-y-5 p-0 sm:grid-cols-[repeat(var(--n-md),minmax(0,1fr))] sm:gap-x-5 leu-md:grid-cols-[repeat(var(--n-lg),minmax(0,1fr))]" aria-labelledby={`dir-${d.id}`}>
                            {d.membros.map((m) => (
                                <li key={m.id}>
                                    <Imagem imagem={m.foto} proporcao={1} legenda="[Foto]" className="rounded-card-sm" decorativa />
                                    <p className="m-0 mt-2.5 text-[15px] leading-[1.3] font-bold wrap-anywhere">{entreAspas(m.apelido)}</p>
                                    <p className="m-0 mt-0.5 text-caption text-leu-gray-700">{formatarCurso(m.curso)}</p>
                                </li>
                            ))}
                        </ul>
                    </li>
                )
            })}
        </ul>
    )
}
