import { Link } from 'react-router-dom'
import EscudoAtletica from '../../../components/site/EscudoAtletica'
import { Button, Esqueleto, listaVazia } from '../../../components/ui'
import { textos } from '../../../content/textos'
import { useAsync } from '../../../hooks/useAsync'
import { listarAtleticas } from '../../../services/leu'

const t = textos.home.fazerParte

/** Row of the atléticas' shields, without a circle behind them, leading to each card. On the page's beige band: the dark shields (MEC, FEA) do not read on black. */
export default function FazerParte() {
    const atleticas = useAsync(listarAtleticas, [])
    return (
        <section className="bg-leu-gray-100 py-(--section-y) text-leu-black" aria-labelledby="fazer-parte-titulo">
            <div className="container-site flex flex-col items-center text-center">
                <h2 id="fazer-parte-titulo">{t.titulo}</h2>
                <p className="mt-5 mb-10 max-w-[52ch] text-lg text-leu-gray-700">{t.texto}</p>
                {!listaVazia(atleticas) && atleticas.status !== 'erro' && (
                    <ul className="m-0 mb-12 flex list-none flex-wrap justify-center gap-x-6 gap-y-6 p-0 [--tamanho:80px] sm:gap-x-8 sm:[--tamanho:96px] leu-lg:[--tamanho:104px]" aria-label="Atléticas" aria-busy={atleticas.status === 'carregando'}>
                        {atleticas.status === 'carregando'
                            ? Array.from({ length: 9 }, (_, i) => <li key={i}><Esqueleto largura="var(--tamanho)" altura="var(--tamanho)" /></li>)
                            : atleticas.dados?.map((a) => (
                                  <li key={a.sigla}>
                                      <Link to={`/atleticas/${a.siglaCompleta}`} className="inline-flex transition-transform duration-160 ease-leu hover:-translate-y-[3px]" aria-label={`${a.sigla}: ver ficha da atlética`}>
                                          <EscudoAtletica atletica={a} semMoldura decorativo />
                                      </Link>
                                  </li>
                              ))}
                    </ul>
                )}
                <Button to="/atleticas">{t.botao}</Button>
            </div>
        </section>
    )
}
