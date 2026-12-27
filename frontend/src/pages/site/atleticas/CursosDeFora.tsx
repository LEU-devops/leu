import { Link } from 'react-router-dom'
import TextoLongo from '../../../components/site/TextoLongo'
import { IconeInstagram } from '../../../components/ui'
import { textos } from '../../../content/textos'
import { urlInstagram } from '../../../lib/formato'

const link = 'toque font-semibold underline underline-offset-4 hover:text-leu-red'

/** Question of who studies Engenharia de Computação or Engenharia Física, whose atléticas are not in the LEU, with the answers always open. Text only: no colour and no shield of theirs. */
export default function CursosDeFora() {
    const { pergunta, respostas, times } = textos.atleticas.cursosDeFora
    return (
        <section aria-labelledby="cursos-de-fora" className="mt-12 leu-md:mt-16">
            <h2 id="cursos-de-fora" className="m-0 max-w-[24ch] text-[length:28px] text-balance sm:max-w-none leu-md:text-[length:32px]">{pergunta}</h2>
            <div className="mt-6 grid gap-x-14 gap-y-8 leu-md:mt-8 leu-md:grid-cols-2">
                {respostas.map(({ curso, texto, instagram }) => (
                    <div key={curso}>
                        <h3 className="m-0 text-lg leading-snug">{curso}</h3>
                        <TextoLongo className="mt-2 text-leu-gray-700">{texto}</TextoLongo>
                        <a href={urlInstagram(instagram)} target="_blank" rel="noopener noreferrer" className={`${link} mt-3 inline-flex items-center gap-2`}>
                            <IconeInstagram tamanho={22} />@{instagram}<span className="sr-only"> no Instagram (abre em nova aba)</span>
                        </a>
                    </div>
                ))}
            </div>
            <TextoLongo className="mt-8 leu-md:mt-10">{times.texto} <Link to={times.para} className={link}>{times.rotulo}</Link></TextoLongo>
        </section>
    )
}
