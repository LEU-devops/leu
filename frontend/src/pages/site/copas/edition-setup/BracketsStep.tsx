import { EMPTY_BOX, PANEL_TITLE, SMALL_BUTTON, WARNING_BOX } from '../../../../components/copas/estilos'
import BracketBuilder from '../../../../components/bracket/BracketBuilder'
import { emptySlots, isComplete, type DraftSlot } from '../../../../components/bracket/slots'
import { useItemAtivoVisivel } from '../../../../hooks/useItemAtivoVisivel'
import { cx } from '../../../../lib/cx'
import { isEventsModality } from '../../../../types/competition'
import { chosen } from './draft'
import type { StepProps } from './EditionSetupPage'

/** `code` is the modality being assembled (from the URL); without one, the first. */
export default function BracketsStep({ draft, update, catalogs, setup, code, onPick }: StepProps & { code: string | null, onPick: (code: string) => void }) {
    const all = chosen(draft, catalogs).modalities
    const modalities = all.filter((modality) => modality.type === 'chaveamento')
    const selected = modalities.find((modality) => modality.code === code) ?? modalities[0]
    const pillsRef = useItemAtivoVisivel<HTMLDivElement>(selected?.code)
    if (!selected) return <p className={EMPTY_BOX}>Nenhuma modalidade desta edição é disputada em chaveamento.</p>

    const rules = setup?.modalities.find((row) => row.code === selected.code)
    const ready = modalities.filter((modality) => isComplete(modality.slots)).length
    const index = modalities.indexOf(selected)
    const next = [...modalities.slice(index + 1), ...modalities.slice(0, index)].find((modality) => modality.slots && !isComplete(modality.slots))

    function setSlots(slots: DraftSlot[] | null) {
        update((current) => ({ ...current, touched: true, modalities: { ...current.modalities, [selected.code]: { ...current.modalities[selected.code], slots } } }))
    }

    return (
        <div className="space-y-6">
            <p className="max-w-[80ch] text-[15px] text-leu-gray-700">
                {ready} de {modalities.length} chaves montadas. Uma chave pode ficar para depois: os inscritos são salvos e ela é montada editando a edição.
                {all.some((modality) => isEventsModality(modality.type)) ? ' As modalidades de provas (atletismo, natação...) têm as provas criadas na página Provas.' : ''}
            </p>

            {/* One scrolling row on phones, wrapping from sm up. */}
            <div ref={pillsRef} className="flex gap-2 overflow-x-auto py-1 [scrollbar-width:none] sm:flex-wrap sm:overflow-visible" role="group" aria-label="Modalidades com chaveamento">
                {modalities.map((modality) => (
                    <button
                        key={modality.code}
                        type="button"
                        aria-pressed={modality === selected}
                        onClick={() => onPick(modality.code)}
                        className={cx(
                            'inline-flex min-h-(--tap-min) shrink-0 cursor-pointer items-center gap-2 rounded-full whitespace-nowrap border border-leu-gray-200 bg-white px-4 text-sm font-semibold text-leu-black transition-colors hover:border-leu-black',
                            modality === selected && 'border-leu-black bg-leu-black text-white',
                        )}
                    >
                        {modality.name}
                        <span className="text-xs font-normal opacity-80">{isComplete(modality.slots) ? '✓ montada' : modality.slots ? 'pendente' : 'sem times'}</span>
                    </button>
                ))}
            </div>

            <section className="space-y-4">
                <div className="flex flex-wrap items-center gap-2">
                    <h4 className={PANEL_TITLE}>{selected.name}</h4>
                    <span className="ml-auto flex flex-wrap">
                        {selected.slots && !rules?.locked ? (
                            <button type="button" onClick={() => setSlots(emptySlots(selected.teams.length))} className={SMALL_BUTTON}>Limpar chave</button>
                        ) : null}
                        {next ? <button type="button" onClick={() => onPick(next.code)} className={SMALL_BUTTON}>Próxima pendente →</button> : null}
                    </span>
                </div>
                {rules?.locked ? <p className={WARNING_BOX}>Esta modalidade já tem resultado, então a chave não muda mais.</p> : null}
                {!rules?.locked && rules?.slots && rules.scheduled ? (
                    <p className={WARNING_BOX}>Esta chave já tem partidas agendadas. Se ela mudar, as datas, os locais e os times neutros são apagados.</p>
                ) : null}
                {selected.slots ? (
                    <BracketBuilder key={selected.code} teams={selected.teams} slots={selected.slots} onChange={setSlots} readOnly={rules?.locked} />
                ) : (
                    <p className={EMPTY_BOX}>
                        {selected.teams.length < 2
                            ? `${selected.name} precisa de pelo menos dois inscritos para ter uma chave.`
                            : `${selected.name} tem ${selected.teams.length} inscritos; a chave aceita até 16.`}
                    </p>
                )}
            </section>
        </div>
    )
}
