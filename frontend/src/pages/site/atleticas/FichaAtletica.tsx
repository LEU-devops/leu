import { textos } from '../../../content/textos'
import { temaAtletica } from '../../../lib/tema'
import type { Atletica } from '../../../types/site'
import CabecalhoFicha from './CabecalhoFicha'
import ConquistasAtletica from './ConquistasAtletica'
import DiretoriaAtletica from './DiretoriaAtletica'
import ModalidadesAtletica from './ModalidadesAtletica'
import SobreAtletica from './SobreAtletica'

interface Props {
    atletica: Atletica | undefined
    /** Sigla in the URL, to tell "nothing chosen" from "not found". */
    siglaPedida?: string
}

/** Full card of the chosen atlética, themed with its colours (CSS variables on the container). */
export default function FichaAtletica({ atletica, siglaPedida }: Props) {
    if (!atletica) {
        return (
            <div className="container-site">
                <p className="m-0 mb-(--section-y) rounded-card border border-dashed border-leu-gray-200 p-8 text-center text-leu-gray-700">{siglaPedida ? textos.atleticas.naoEncontrada : textos.atleticas.semSelecao}</p>
            </div>
        )
    }
    return (
        <article className="mb-(--section-y) focus:outline-none" style={temaAtletica(atletica)} aria-labelledby="ficha-titulo">
            <CabecalhoFicha atletica={atletica} />
            <div className="container-site [--acento:var(--atl-primaria,var(--red))]">
                <SobreAtletica atletica={atletica} />
                <DiretoriaAtletica sigla={atletica.sigla} />
                <div className="grid gap-x-14 leu-md:grid-cols-2">
                    <ModalidadesAtletica timeIds={atletica.timeIds} />
                    <ConquistasAtletica conquistas={atletica.conquistas} />
                </div>
            </div>
        </article>
    )
}
