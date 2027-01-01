import { useRef, useState, type FormEvent } from 'react'
import { ERROR_BOX, FIELD_LABEL, INPUT_CLASS, PRIMARY_BUTTON } from '../copas/estilos'
import { createEvent, type EventsView } from '../../services/competition'
import type { ModalityRef } from '../../types/competition'
import { EVENT_FLAGS, type EventFlags } from '../../types/competition'
import EventFlagsFields from './EventFlagsFields'
import { errorMessage } from './shared'

interface Props {
    modality: ModalityRef
    onChange: (view: EventsView) => void
}

/** Adds an event to the modality: a name and how it scores (revezamento and/or demonstrativa), and whether it breaks ties. */
export default function NewEventForm({ modality, onChange }: Props) {
    const [name, setName] = useState('')
    const [flags, setFlags] = useState<EventFlags>({ demonstrativa: false, revezamento: false, desempate: false })
    const [error, setError] = useState<string | null>(null)
    const [isSaving, setIsSaving] = useState(false)
    const nameInput = useRef<HTMLInputElement>(null)

    async function add(event: FormEvent<HTMLFormElement>) {
        event.preventDefault()
        const trimmed = name.trim()
        if (!trimmed) return
        setError(null)
        setIsSaving(true)
        try {
            onChange(await createEvent(modality, trimmed, flags))
            setName('')
            setFlags({ ...flags, desempate: false }) // keep the others, so several relays can be added in a row; only one event is the desempate
            nameInput.current?.focus()
        } catch (saveError) {
            setError(errorMessage(saveError, 'Não foi possível adicionar a prova.'))
        } finally {
            setIsSaving(false)
        }
    }

    const hint = EVENT_FLAGS.filter((f) => flags[f.key]).map((f) => f.hint.toLowerCase()).join(' · ') || 'Pontua pela tabela, até 2 atletas por time'

    return (
        <div className="rounded-card border border-leu-gray-200 bg-white p-4">
            <form className="flex flex-wrap items-end gap-2" onSubmit={add}>
                <label className={FIELD_LABEL}>
                    Nova prova
                    <input ref={nameInput} className={`${INPUT_CLASS} w-52`} value={name} required placeholder="Ex.: 100m rasos" disabled={isSaving} onChange={(e) => setName(e.target.value)} />
                </label>
                <EventFlagsFields value={flags} disabled={isSaving} onChange={setFlags} />
                <button type="submit" className={PRIMARY_BUTTON} disabled={isSaving || !name.trim()}>
                    {isSaving ? 'Adicionando...' : 'Adicionar'}
                </button>
                <span className="pb-3 text-[13px] text-leu-gray-700">{hint}</span>
            </form>
            {error ? <p className={`${ERROR_BOX} mt-3`}>{error}</p> : null}
        </div>
    )
}
