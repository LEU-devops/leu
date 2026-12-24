import EscudoAtletica from '../../../components/site/EscudoAtletica'
import Hero from '../../../components/site/Hero'
import { textos } from '../../../content/textos'
import { useAsync } from '../../../hooks/useAsync'
import { listarAtleticas } from '../../../services/leu'

const t = textos.atleticas.hero

/** Text on the left; the nine shields as a wall on the right (decorative: the selector below names each one). */
export default function HeroAtleticas() {
    const atleticas = useAsync(listarAtleticas, [])
    const lista = atleticas.dados ?? []
    return (
        <Hero
            tom="preto"
            idTitulo="hero-atleticas"
            rotulo={t.rotulo}
            titulo={t.titulo}
            texto={t.texto}
            lateral={
                lista.length > 0 && (
                    <ul className="m-0 hidden list-none grid-cols-3 justify-items-center gap-5 p-0 leu-md:grid" aria-hidden="true">
                        {lista.map((a) => (
                            <li key={a.sigla}><EscudoAtletica atletica={a} tamanho={120} decorativo /></li>
                        ))}
                    </ul>
                )
            }
        />
    )
}
