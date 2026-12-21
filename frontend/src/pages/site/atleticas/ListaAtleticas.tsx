import { Link } from 'react-router-dom'
import { EstadoAsync, Esqueleto } from '../../../components/ui'
import type { EstadoAsync as Estado } from '../../../hooks/useAsync'
import type { Atletica } from '../../../types/site'
import FaixaAtletica from './FaixaAtletica'

/** One strip per atlética, stacked, plus the link to send missing results through Contato. */
export default function ListaAtleticas({ estado }: { estado: Estado<Atletica[]> & { recarregar: () => void } }) {
    return (
        <section className="py-(--section-y)" aria-label="Atléticas">
            <div className="container-site">
                <EstadoAsync
                    estado={estado}
                    esqueleto={<div className="grid gap-3">{Array.from({ length: 9 }, (_, i) => <Esqueleto key={i} largura="100%" altura={112} />)}</div>}
                    mensagemVazio="Nenhuma atlética cadastrada ainda."
                >
                    {(lista) => (
                        <>
                            <ul className="m-0 grid list-none gap-3 p-0">
                                {[...lista].sort((a, b) => a.siglaCompleta.localeCompare(b.siglaCompleta, 'pt-BR')).map((a) => <li key={a.sigla}><FaixaAtletica atletica={a} /></li>)}
                            </ul>
                            <p className="m-0 mt-8">
                                <Link to="/contato?assunto=liga" className="font-semibold underline underline-offset-4 hover:text-[#C10000]">Sua atlética tem conquistas que não estão aqui? Envie pelo Contato</Link>
                            </p>
                        </>
                    )}
                </EstadoAsync>
            </div>
        </section>
    )
}
