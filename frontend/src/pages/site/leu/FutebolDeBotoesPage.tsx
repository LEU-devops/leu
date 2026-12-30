import { textos } from '../../../content/textos'
import { useMediaQuery } from '../../../hooks/useMediaQuery'
import { usePageMeta } from '../../../hooks/usePageMeta'
import ComoAtua from './ComoAtua'

const t = textos.paginas.futebolDeBotoes

/** The button football at an address of its own, to send to somebody: the same game of the home page (ComoAtua.tsx), already open. */
export default function FutebolDeBotoesPage() {
    const larga = useMediaQuery('(min-width: 60rem)')
    usePageMeta(t.titulo, t.descricao)
    return (
        <section data-capa className="on-dark min-h-svh overflow-x-clip bg-leu-black pt-(--header-h) text-leu-paper">
            <div className="container-site pt-4 pb-10 [--acima:76px] leu-md:pb-16"><ComoAtua larga={larga} pagina /></div>
        </section>
    )
}
