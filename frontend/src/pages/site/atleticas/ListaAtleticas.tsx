import { Link } from 'react-router-dom'
import { EstadoAsync, Esqueleto } from '../../../components/ui'
import type { EstadoAsync as Estado } from '../../../hooks/useAsync'
import type { Atletica } from '../../../types/site'
import BlocoAtletica from './BlocoAtletica'

/** 3x3 grid of atlética blocks (one column on phones), plus the link to send missing results through Contato. */
export default function ListaAtleticas({ estado }: { estado: Estado<Atletica[]> & { recarregar: () => void } }) {
    return (
        <section className="py-(--section-y)" aria-label="Atléticas">
            <div className="container-site">
                <EstadoAsync
                    estado={estado}
                    esqueleto={<div className="grid gap-2 sm:grid-cols-3">{Array.from({ length: 9 }, (_, i) => <Esqueleto key={i} largura="100%" altura={340} />)}</div>}
                    mensagemVazio="Nenhuma atlética cadastrada ainda."
                >
                    {(lista) => (
                        <>
                            <ul className="m-0 grid list-none gap-2 p-0 sm:grid-cols-3">
                                {[...lista].sort((a, b) => a.siglaCompleta.localeCompare(b.siglaCompleta, 'pt-BR')).map((a, i) => <li key={a.sigla}><BlocoAtletica atletica={a} noMeio={i % 3 === 1} /></li>)}
                            </ul>
                            <p className="m-0 mt-8">
                                <Link to="/contato?assunto=conquistas" className="toque font-semibold underline underline-offset-4 hover:text-leu-red">Sua atlética tem conquistas que não estão aqui? Envie pelo Contato</Link>
                            </p>
                        </>
                    )}
                </EstadoAsync>
            </div>
        </section>
    )
}
