import { Link } from 'react-router-dom'
import EscudoAtletica from '../../../components/site/EscudoAtletica'
import { Button, Esqueleto, listaVazia } from '../../../components/ui'
import { textos } from '../../../content/textos'
import { useAsync } from '../../../hooks/useAsync'
import { listarAtleticas } from '../../../services/leu'

const t = textos.home.fazerParte

/** Row of the atléticas' shields leading to each card. */
export default function FazerParte() {
    const atleticas = useAsync(listarAtleticas, [])
    return (
        <section className="on-dark bg-leu-black py-(--section-y) text-white" aria-labelledby="fazer-parte-titulo">
            <div className="container-site flex flex-col items-center text-center">
                <h2 id="fazer-parte-titulo" className="text-[length:calc(var(--text-h2)*1.35)]">{t.titulo}</h2>
                <p className="mt-5 mb-10 max-w-[52ch] text-lg text-leu-gray-400">{t.texto}</p>
                {!listaVazia(atleticas) && atleticas.status !== 'erro' && (
                    <ul className="m-0 mb-10 flex list-none flex-wrap justify-center gap-4 p-0" aria-label="Atléticas" aria-busy={atleticas.status === 'carregando'}>
                        {atleticas.status === 'carregando'
                            ? Array.from({ length: 9 }, (_, i) => <li key={i}><Esqueleto largura={72} altura={72} redondo /></li>)
                            : atleticas.dados?.map((a) => (
                                  <li key={a.sigla}>
                                      <Link to={`/atleticas/${a.sigla.toLowerCase()}`} className="inline-flex rounded-full transition-transform duration-160 ease-leu hover:-translate-y-[3px]" aria-label={`${a.sigla}: ver ficha da atlética`}>
                                          <EscudoAtletica atletica={a} tamanho={72} decorativo />
                                      </Link>
                                  </li>
                              ))}
                    </ul>
                )}
                <Button to="/atleticas" variante="branco">{t.botao}</Button>
            </div>
        </section>
    )
}
