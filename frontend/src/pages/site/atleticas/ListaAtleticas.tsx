import { Link } from 'react-router-dom'
import { EstadoAsync, Esqueleto } from '../../../components/ui'
import { textos } from '../../../content/textos'
import type { EstadoAsync as Estado } from '../../../hooks/useAsync'
import type { Atletica } from '../../../types/site'
import BlocoAtletica from './BlocoAtletica'

const grade = 'm-0 grid list-none p-0 sm:grid-cols-3'
const { semAtletica, enviarConquistas } = textos.atleticas.lista

/** The nine atléticas in the colour of each one, from edge to edge and in the alphabetical order of the courses, plus what does not fit there. */
export default function ListaAtleticas({ estado }: { estado: Estado<Atletica[]> & { recarregar: () => void } }) {
    return (
        <section aria-label="Atléticas">
            <EstadoAsync
                estado={estado}
                esqueleto={<div aria-hidden="true" className={grade}>{Array.from({ length: 9 }, (_, i) => <Esqueleto key={i} altura="auto" className="min-h-[112px] rounded-none sm:aspect-[6/5]" />)}</div>}
                mensagemVazio="Nenhuma atlética cadastrada ainda."
            >
                {(lista) => (
                    <ul className={grade}>
                        {[...lista].sort((a, b) => (a.cursos[0] ?? '').localeCompare(b.cursos[0] ?? '', 'pt-BR')).map((a) => <li key={a.sigla}><BlocoAtletica atletica={a} /></li>)}
                    </ul>
                )}
            </EstadoAsync>
            <div className="container-site grid gap-x-16 gap-y-8 py-(--section-y) md:grid-cols-2">
                <div>
                    <h2 className="text-(length:--text-title)">{semAtletica.titulo}</h2>
                    <p className="m-0 mt-3 max-w-[46ch]">{semAtletica.texto}</p>
                    <Link to="/times" className="mt-1 inline-flex min-h-(--tap-min) items-center font-bold text-leu-red underline decoration-2 underline-offset-4 hover:decoration-4">{semAtletica.acao}</Link>
                </div>
                <div>
                    <h2 className="text-(length:--text-title)">{enviarConquistas.titulo}</h2>
                    <p className="m-0 mt-3 max-w-[46ch]">{enviarConquistas.texto}</p>
                    <Link to="/contato?assunto=conquistas" className="mt-1 inline-flex min-h-(--tap-min) items-center font-bold text-leu-red underline decoration-2 underline-offset-4 hover:decoration-4">{enviarConquistas.acao}</Link>
                </div>
            </div>
        </section>
    )
}
