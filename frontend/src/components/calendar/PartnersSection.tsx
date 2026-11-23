import { useState } from 'react'
import { calendarErrorMessage, invitePartner, removePartner, respondInvitation } from '../../services/calendar'
import type { CalendarEvent, CalendarOwner, CalendarOwnerOption } from '../../types/calendar'
import { ownerLabel } from '../../utils/calendar'
import OrganizationLogo from '../OrganizationLogo'
import Select from '../Select'

interface Props {
    event: CalendarEvent
    /** Every organization and team, to invite. */
    allOwners: CalendarOwnerOption[]
    /** The event after a change (null when the user can no longer see it). */
    onChanged: (event: CalendarEvent | null) => Promise<void> | void
}

const STATUS_LABELS: Record<CalendarOwner['status'], string | null> = {
    aceito: null,
    pendente: 'Aguardando resposta',
    recusado: 'Recusou',
}

const SMALL_BUTTON = 'rounded-lg border border-white/10 px-2 py-1 text-xs text-zinc-300 transition hover:bg-white/10 disabled:opacity-50'

function key(owner: Pick<CalendarOwnerOption, 'kind' | 'id'>): string {
    return `${owner.kind}:${owner.id}`
}

/**
 * Owners of the event and their invitations. Managers invite partners and withdraw invitations;
 * each partner's managers answer for it or take it out (never the last one).
 */
export default function PartnersSection({ event, allOwners, onChanged }: Props) {
    const [busy, setBusy] = useState(false)
    const [error, setError] = useState<string | null>(null)
    const [inviting, setInviting] = useState(false)
    const accepted = event.owners.filter((owner) => owner.status === 'aceito')
    // Owners already in the event (a declined one may be invited again).
    const taken = new Set(event.owners.filter((owner) => owner.status !== 'recusado').map(key))
    const options = allOwners.filter((owner) => !taken.has(key(owner)))

    async function run(action: () => Promise<CalendarEvent | null>) {
        setBusy(true)
        setError(null)
        try {
            await onChanged(await action())
            setInviting(false)
        } catch (caught) {
            setError(calendarErrorMessage(caught))
        } finally {
            setBusy(false)
        }
    }

    function actionsFor(owner: CalendarOwner) {
        if (owner.status === 'pendente' && owner.managed)
            return (
                <>
                    <button type="button" className="rounded-lg bg-red-600 px-2 py-1 text-xs font-semibold text-white transition hover:bg-red-500 disabled:opacity-50" disabled={busy} onClick={() => run(() => respondInvitation(event.id, owner, true))}>
                        Aceitar
                    </button>
                    <button type="button" className={SMALL_BUTTON} disabled={busy} onClick={() => run(() => respondInvitation(event.id, owner, false))}>
                        Recusar
                    </button>
                </>
            )
        if (owner.status !== 'aceito' && event.can_manage)
            return <button type="button" className={SMALL_BUTTON} disabled={busy} onClick={() => run(() => removePartner(event.id, owner))}>Cancelar convite</button>
        if (owner.status === 'aceito' && owner.managed && accepted.length > 1)
            return <button type="button" className={SMALL_BUTTON} disabled={busy} onClick={() => run(() => removePartner(event.id, owner))}>Sair da parceria</button>
        return null
    }

    return (
        <section className="space-y-2">
            <p className="text-[11px] font-semibold uppercase tracking-[0.15em] text-zinc-500">{event.owners.length > 1 ? 'Parceria' : 'Organização'}</p>
            <ul className="space-y-2">
                {event.owners.map((owner) => (
                    <li key={key(owner)} className="flex flex-wrap items-center gap-2">
                        <OrganizationLogo organization={owner.organization} className="h-8 w-8" />
                        <span className="min-w-0 flex-1 text-zinc-200">
                            {owner.name}
                            {owner.kind === 'team' ? <span className="text-zinc-500"> · {owner.organization.name}</span> : null}
                            {STATUS_LABELS[owner.status] ? (
                                <span className={`ml-2 inline-block whitespace-nowrap rounded-full px-2 py-0.5 text-[11px] ${owner.status === 'pendente' ? 'bg-amber-950/60 text-amber-300' : 'bg-white/10 text-zinc-400'}`}>
                                    {STATUS_LABELS[owner.status]}
                                </span>
                            ) : null}
                        </span>
                        <span className="flex gap-1.5">{actionsFor(owner)}</span>
                    </li>
                ))}
            </ul>

            {event.can_manage ? (
                inviting ? (
                    <div className="flex items-center gap-2">
                        <Select<string>
                            value=""
                            placeholder="Escolha a entidade ou o time"
                            className="flex-1"
                            options={options.map((owner) => ({ value: key(owner), label: ownerLabel(owner) }))}
                            onChange={(value) => {
                                const owner = options.find((option) => key(option) === value)
                                if (owner) run(() => invitePartner(event.id, owner))
                            }}
                        />
                        <button type="button" className={SMALL_BUTTON} onClick={() => setInviting(false)}>Fechar</button>
                    </div>
                ) : (
                    <button type="button" className={SMALL_BUTTON} disabled={busy} onClick={() => setInviting(true)}>+ Convidar parceiro</button>
                )
            ) : null}

            {error ? <p className="rounded-xl border border-red-900/60 bg-red-950/40 px-3 py-2 text-xs text-red-200">{error}</p> : null}
        </section>
    )
}
