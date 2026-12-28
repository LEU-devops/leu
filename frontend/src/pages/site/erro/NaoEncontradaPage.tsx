import { Link } from 'react-router-dom'
import Marcas from '../../../components/site/patada/Marcas'
import Pata from '../../../components/site/patada/Pata'
import TextoLongo from '../../../components/site/TextoLongo'
import { Button } from '../../../components/ui'
import { textos } from '../../../content/textos'
import { usePageMeta } from '../../../hooks/usePageMeta'
import { usePatada } from './usePatada'

const t = textos.paginas.naoEncontrada

/** The paw is the zero of the 404. It claws the page when it opens, and again for whoever touches it (usePatada). */
export default function NaoEncontradaPage() {
    usePageMeta(t.titulo, t.descricao, undefined, true)
    const { cena, pata, lado, baterDeNovo } = usePatada()
    return (
        <section ref={cena} data-capa className="on-dark relative isolate flex min-h-svh flex-col overflow-clip bg-leu-black pt-(--header-h) text-leu-paper" aria-labelledby="titulo-erro">
            <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-1">
                <Marcas className={lado === 0 ? undefined : 'opacity-0'} />
                <Marcas espelhadas className={lado === 1 ? undefined : 'opacity-0'} />
            </div>

            <div className="container-site flex flex-1 items-center justify-center py-8 text-[length:min(62svh,50vw)] leading-none">
                <Quatro />
                <button ref={pata} type="button" onClick={baterDeNovo} aria-label={t.pata} className="group/pata relative z-3 mx-[0.02em] w-[0.7em] shrink-0 cursor-pointer border-0 bg-transparent p-0 text-inherit">
                    <Pata className="block w-full [&_[data-garra]]:transition-transform [&_[data-garra]]:duration-300 [&_[data-garra]]:ease-elastico group-hover/pata:[&_[data-garra]]:scale-y-130" />
                </button>
                <Quatro />
            </div>

            <div className="container-site relative z-2 flex flex-col gap-6 pb-10 leu-md:flex-row leu-md:items-end leu-md:justify-between leu-md:pb-14">
                <div>
                    <h1 id="titulo-erro" className="text-[length:clamp(36px,5vw,72px)]">{t.titulo}</h1>
                    <TextoLongo className="mt-3">{t.texto}</TextoLongo>
                </div>
                <div className="flex flex-col gap-4 sm:items-start leu-md:items-end">
                    <Button to="/" variante="branco">{t.voltar}</Button>
                    <nav aria-label={t.atalhos.rotulo}>
                        <ul className="m-0 flex list-none flex-wrap gap-x-6 p-0">
                            {t.atalhos.links.map(({ rotulo, para }) => (
                                <li key={para}><Link to={para} className="toque font-semibold text-leu-paper underline underline-offset-4 hover:decoration-2">{rotulo}</Link></li>
                            ))}
                        </ul>
                    </nav>
                </div>
            </div>
        </section>
    )
}

function Quatro() {
    return <span aria-hidden="true" className="condensada leading-[0.72] select-none">4</span>
}
