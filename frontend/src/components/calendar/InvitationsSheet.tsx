import { useState } from 'react'
import { calendarErrorMessage, respondInvitation } from '../../services/calendar'
import type { CalendarEvent, CalendarInvitation } from '../../types/calendar'
import { ownerLabel, ownersLabel, whenLabel } from '../../utils/calendar'
import Sheet from './Sheet'

interface Props {
    invitations: CalendarInvitation[]
    /** An invitation was answered: reload the invitations and the calendar. */
    onAnswered: () => void
    onOpen: (event: CalendarEvent) => void
    onClose: () => void
}

/** Partnership invitations to the organizations and teams the user manages. */
export default function InvitationsSheet({ invitations, onAnswered, onOpen, onClose }: Props) {
    const [busy, setBusy] = useState<string | null>(null)
    const [error, setError] = useState<string | null>(null)

    async function answer(invitation: CalendarInvitation, accept: boolean) {
        const key = `${invitation.event.id}:${invitation.owner.kind}:${invitation.owner.id}`
        setBusy(key)
        setError(null)
        try {
            await respondInvitation(invitation.event.id, invitation.owner, accept)
            onAnswered()
        } catch (caught) {
            setError(calendarErrorMessage(caught))
        } finally {
            setBusy(null)
        }
    }

    return (
        <Sheet title="Convites de parceria" onClose={onClose}>
            {invitations.length === 0 ? <p className="text-sm text-zinc-400">Nenhum convite pendente.</p> : null}
            <ul className="space-y-3">
                {invitations.map((invitation) => {
                    const key = `${invitation.event.id}:${invitation.owner.kind}:${invitation.owner.id}`
                    return (
                        <li key={key} className="space-y-2 rounded-2xl border border-white/10 bg-white/[0.03] p-3 text-sm">
                            <p className="text-xs text-zinc-400">
                                {ownersLabel(invitation.event)} convidou <span className="text-zinc-200">{ownerLabel(invitation.owner)}</span>
                                {invitation.invited_by ? <> (por {invitation.invited_by})</> : null}
                            </p>
                            <button type="button" onClick={() => onOpen(invitation.event)} className="block text-left">
                                <span className="block font-semibold text-zinc-100 hover:text-red-300">{invitation.event.title}</span>
                                <span className="block text-xs text-zinc-400 first-letter:uppercase">{whenLabel(invitation.event)}</span>
                            </button>
                            <div className="flex gap-2">
                                <button
                                    type="button"
                                    disabled={busy !== null}
                                    onClick={() => answer(invitation, true)}
                                    className="rounded-xl bg-red-600 px-3 py-1.5 text-sm font-semibold text-white transition hover:bg-red-500 disabled:opacity-50"
                                >
                                    {busy === key ? 'Salvando...' : 'Aceitar'}
                                </button>
                                <button
                                    type="button"
                                    disabled={busy !== null}
                                    onClick={() => answer(invitation, false)}
                                    className="rounded-xl border border-white/10 px-3 py-1.5 text-sm text-zinc-300 transition hover:bg-white/10 disabled:opacity-50"
                                >
                                    Recusar
                                </button>
                            </div>
                        </li>
                    )
                })}
            </ul>
            {error ? <p className="mt-3 rounded-xl border border-red-900/60 bg-red-950/40 px-3 py-2 text-sm text-red-200">{error}</p> : null}
        </Sheet>
    )
}
