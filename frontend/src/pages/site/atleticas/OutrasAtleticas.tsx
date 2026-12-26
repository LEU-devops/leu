import { Link } from 'react-router-dom'
import { tituloSecao } from '../../../components/site/estilosPagina'
import type { Atletica } from '../../../types/site'
import LogoAtletica from './LogoAtletica'
import { naCor } from './naCor'

/** The other eight at the end of the page of an atlética, each on its colour, from edge to edge. */
export default function OutrasAtleticas({ atleticas }: { atleticas: Atletica[] }) {
    if (atleticas.length === 0) return null
    return (
        <nav aria-labelledby="outras-atleticas">
            <h2 id="outras-atleticas" className={`container-site pb-6 ${tituloSecao}`}>Outras atléticas</h2>
            <ul className="m-0 grid list-none grid-cols-2 p-0 sm:grid-cols-4 leu-lg:grid-cols-8">
                {atleticas.map((a) => {
                    const { fundo, texto, filtro } = naCor(a)
                    return (
                        <li key={a.sigla}>
                            <Link to={`/atleticas/${a.siglaCompleta}`} style={{ backgroundColor: fundo, color: texto }} className="group relative flex h-full flex-col items-start gap-4 px-5 py-6 focus-visible:z-1 focus-visible:rounded-none">
                                <LogoAtletica atletica={a} className="size-20 transition-transform duration-500 ease-leu group-hover:scale-[1.06]" style={filtro ? { filter: filtro } : undefined} />
                                <span className="mt-auto">
                                    <span className="condensada block text-2xl leading-none">{a.siglaCompleta}</span>
                                    <span className="mt-1.5 block text-sm leading-tight">{a.cursos.join(', ')}</span>
                                </span>
                            </Link>
                        </li>
                    )
                })}
            </ul>
        </nav>
    )
}
