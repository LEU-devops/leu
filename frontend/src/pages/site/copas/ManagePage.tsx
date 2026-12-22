import { Link, useLocation, useSearchParams } from 'react-router-dom'
import EditionsSection from '../../../components/admin/EditionsSection'
import ModalitiesSection from '../../../components/admin/ModalitiesSection'
import ResultsSection from '../../../components/admin/ResultsSection'
import VenuesSection from '../../../components/admin/VenuesSection'
import CabecalhoPagina from '../../../components/copas/CabecalhoPagina'
import { EMPTY_BOX, PANEL, SMALL_BUTTON, SMALL_PRIMARY } from '../../../components/copas/estilos'
import { Carregando } from '../../../components/ui'
import { ABAS_GERENCIAR, rotasCopa, type AbaGerenciar } from '../../../config/navegacao'
import { editionLabel, useEdition } from '../../../contexts/edition'
import { useItemAtivoVisivel } from '../../../hooks/useItemAtivoVisivel'
import { cx } from '../../../lib/cx'

/** The current edition: shortcuts to its setup, and its final results. */
function CurrentEdition() {
    const { editions } = useEdition()
    const current = editions.find((edition) => edition.is_current)
    if (editions.length === 0) return <Carregando />
    if (!current) return <p className={EMPTY_BOX}>Nenhuma edição é a atual. Escolha uma na aba Edições anteriores.</p>
    return (
        <>
            <section className={`${PANEL} flex flex-wrap items-center gap-x-4 gap-y-2 p-4 sm:p-5`}>
                <div className="min-w-0 flex-1">
                    <h3 className="text-xl">{editionLabel(current)}</h3>
                    <p className="mt-0.5 text-sm text-leu-gray-700">Entidades, modalidades e inscritos, chaveamentos e horários de início.</p>
                </div>
                <Link to={`${rotasCopa.edicoes}/${current.id}`} className={SMALL_PRIMARY}>Editar edição</Link>
                <Link to={`${rotasCopa.edicoes}/${current.id}?etapa=chaveamentos`} className={SMALL_BUTTON}>Montar chaveamentos</Link>
                <Link to={`${rotasCopa.edicoes}/${current.id}?etapa=horarios`} className={SMALL_BUTTON}>Horários</Link>
            </section>
            <ResultsSection key={current.id} editionId={current.id} />
        </>
    )
}

/** Everything managers do, in tabs kept in `?aba=`: the current edition, the editions, modalities and venues. */
export default function ManagePage() {
    const aviso = (useLocation().state as { aviso?: string } | null)?.aviso
    const [params, setParams] = useSearchParams()
    const aba: AbaGerenciar = ABAS_GERENCIAR.find((item) => item.chave === params.get('aba'))?.chave ?? 'atual'
    const tabsRef = useItemAtivoVisivel<HTMLDivElement>(aba)

    return (
        <div className="space-y-4">
            <CabecalhoPagina rotulo="Administração" titulo="Gerenciar copas">
                Só a presidência e a diretoria de Esportes da LEU podem salvar alterações.
            </CabecalhoPagina>

            <div ref={tabsRef} role="tablist" aria-label="Seções de Gerenciar" className="-mx-(--gutter) flex gap-1.5 overflow-x-auto px-(--gutter) py-0.5 [scrollbar-width:none] sm:mx-0 sm:px-0">
                {ABAS_GERENCIAR.map((item) => (
                    <button
                        key={item.chave}
                        type="button"
                        role="tab"
                        aria-selected={item.chave === aba}
                        aria-pressed={item.chave === aba}
                        onClick={() => setParams(item.chave === 'atual' ? {} : { aba: item.chave })}
                        className={cx(
                            'inline-flex h-9 shrink-0 cursor-pointer items-center rounded-full border border-leu-gray-200 bg-white px-3.5 text-sm font-semibold whitespace-nowrap text-leu-black transition-colors hover:border-leu-black',
                            item.chave === aba && 'border-leu-black bg-leu-black text-white',
                        )}
                    >
                        {item.rotulo}
                    </button>
                ))}
            </div>

            {aviso ? <p role="status" className="rounded-card-sm border border-emerald-300 bg-emerald-50 px-4 py-2 text-sm font-medium text-emerald-900">{aviso}</p> : null}

            <div role="tabpanel" className="space-y-4">
                {aba === 'atual' ? <CurrentEdition /> : null}
                {aba === 'edicoes' ? <EditionsSection /> : null}
                {aba === 'modalidades' ? <ModalitiesSection /> : null}
                {aba === 'locais' ? <VenuesSection /> : null}
            </div>
        </div>
    )
}

