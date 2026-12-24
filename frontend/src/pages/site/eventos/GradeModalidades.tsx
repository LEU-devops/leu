import { cx } from '../../../lib/cx'
import IconeDoEsporte from '../times/IconeDoEsporte'

/** Modalities of an event in a still grid, in alphabetical order: black symbol on white with the name under it, aligned to the left. */
export default function GradeModalidades({ modalidades }: { modalidades: string[] }) {
    const emOrdem = [...modalidades].sort((a, b) => a.localeCompare(b, 'pt-BR'))
    return (
        // Six modalities (TUC) fill one line of six, instead of leaving one alone in the second.
        <ul className={cx('m-0 grid list-none grid-cols-3 gap-x-3 gap-y-9 p-0 leu-md:mt-4 leu-md:gap-x-6 leu-md:gap-y-14', emOrdem.length === 6 ? 'leu-md:grid-cols-6' : 'leu-md:grid-cols-5')}>
            {emOrdem.map((nome) => (
                <li key={nome}>
                    {/* The drawing has an empty margin: the negative one lines it up with the name. */}
                    <span className="-ml-1 block leu-md:-ml-1.5 [&>svg]:block [&>svg]:size-11 leu-md:[&>svg]:size-16"><IconeDoEsporte modalidade={nome} size={64} stroke={1.25} /></span>
                    <span className="condensada mt-3 block text-[length:clamp(13px,4.1vw,24px)] leading-none leu-md:mt-4">{nome}</span>
                </li>
            ))}
        </ul>
    )
}
