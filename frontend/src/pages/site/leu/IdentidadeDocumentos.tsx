import { Link } from 'react-router-dom'
import { Esqueleto, IconeSetaDiagonal, IconeSetaDireita } from '../../../components/ui'
import { textos } from '../../../content/textos'
import { useAsync } from '../../../hooks/useAsync'
import { cx } from '../../../lib/cx'
import { listarDocumentos } from '../../../services/leu'

const t = textos.identidade

const textoEscuro = 'm-0 mb-4 max-w-[56ch] text-leu-gray-400'
const linhaDocumento = 'flex min-h-14 items-center justify-between gap-4 border-b border-leu-graphite py-1.5'
const linkVermelho = 'inline-flex min-h-(--tap-min) items-center gap-1.5 font-bold text-leu-red-on-dark underline-offset-4 hover:underline'

/** Black band with the documents. */
export default function IdentidadeDocumentos() {
    const documentos = useAsync(listarDocumentos, [])
    return (
        <section className="on-dark bg-leu-black py-(--section-y) text-leu-paper" aria-labelledby="documentos-titulo">
            <div className="container-site max-w-[calc(var(--content-max)+2*var(--gutter))]">
                <div className="max-w-[720px]">
                    <h2 id="documentos-titulo" className="mb-5">{t.documentos}</h2>
                    <ul className="m-0 list-none p-0" aria-labelledby="documentos-titulo">
                        {documentos.status === 'carregando' &&
                            Array.from({ length: 3 }, (_, i) => (
                                <li key={i} aria-hidden="true" className={linhaDocumento}><Esqueleto largura="60%" altura={18} sobreEscuro /></li>
                            ))}
                        {documentos.status === 'erro' && (
                            <li className={cx(linhaDocumento, textoEscuro)}>
                                Não foi possível carregar os documentos.{' '}
                                <button type="button" className="min-h-(--tap-min) cursor-pointer border-0 bg-none p-0 font-bold text-leu-red-on-dark underline" onClick={documentos.recarregar}>Tentar de novo</button>
                            </li>
                        )}
                        {documentos.dados?.map((d) => (
                            <li key={d.id} className={linhaDocumento}>
                                <span>{d.titulo}</span>
                                <a href={d.url} target="_blank" rel="noopener noreferrer" className={cx(linkVermelho, 'whitespace-nowrap')}>
                                    PDF <IconeSetaDiagonal />
                                    <span className="sr-only">: {d.titulo} (abre em nova aba)</span>
                                </a>
                            </li>
                        ))}
                        <li className={linhaDocumento}>
                            <Link to="/social#comissao" className={linkVermelho}>
                                {t.comissaoLink} <IconeSetaDireita />
                            </Link>
                        </li>
                    </ul>
                </div>
            </div>
        </section>
    )
}
