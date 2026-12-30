import TextoLongo from '../../../components/site/TextoLongo'
import { textos } from '../../../content/textos'
import { atleticasDeFora } from '../../../data/cursosEngenharia'
import RedesDaAtletica from './RedesDaAtletica'

/** Question of who studies Engenharia de Computação or Engenharia Física, whose atléticas are not in the LEU, with the answers always open. Text only: no colour and no shield of theirs. */
export default function CursosDeFora() {
    const { pergunta, respostas } = textos.atleticas.cursosDeFora
    return (
        <section aria-labelledby="cursos-de-fora" className="mt-12 leu-md:mt-16">
            <h2 id="cursos-de-fora" className="m-0 max-w-[24ch] text-[length:28px] text-balance sm:max-w-none leu-md:text-[length:32px]">{pergunta}</h2>
            <div className="mt-6 grid gap-x-14 gap-y-8 leu-md:mt-8 leu-md:grid-cols-2">
                {respostas.map(({ curso, texto, atletica }) => (
                    <div key={curso}>
                        <h3 className="m-0 text-lg leading-snug">{curso}</h3>
                        <TextoLongo className="mt-2 text-leu-gray-700">{texto}</TextoLongo>
                        <div className="mt-2 -ml-2 flex items-center gap-3"><RedesDaAtletica nome={atletica} {...atleticasDeFora[atletica]} posicao="abaixo" classeEtiqueta="bg-leu-black text-leu-paper" /></div>
                    </div>
                ))}
            </div>
        </section>
    )
}
