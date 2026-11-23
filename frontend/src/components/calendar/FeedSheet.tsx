import { useEffect, useState } from 'react'
import { feedUrl, getFeedToken } from '../../services/calendar'
import ConfirmDialog from '../ConfirmDialog'
import Sheet from './Sheet'

interface Props {
    onClose: () => void
}

const BUTTON = 'rounded-xl border border-white/10 px-3 py-2 text-sm text-zinc-200 transition hover:bg-white/10 disabled:opacity-50'

/**
 * The user's personal feed: "Meu calendário" in Google Calendar, iPhone or Outlook, kept up to date
 * by the app. The link is secret; a new one revokes the old.
 */
export default function FeedSheet({ onClose }: Props) {
    const [token, setToken] = useState<string | null>(null)
    const [error, setError] = useState<string | null>(null)
    const [copied, setCopied] = useState(false)
    const [confirmRenew, setConfirmRenew] = useState(false)
    const [busy, setBusy] = useState(false)

    useEffect(() => {
        let cancelled = false
        getFeedToken()
            .then(({ token }) => !cancelled && setToken(token))
            .catch(() => !cancelled && setError('Não foi possível gerar o link.'))
        return () => {
            cancelled = true
        }
    }, [])

    const url = token ? feedUrl(token) : ''
    const webcal = url.replace(/^https?:/, 'webcal:')

    async function copy() {
        try {
            await navigator.clipboard.writeText(url)
            setCopied(true)
            setTimeout(() => setCopied(false), 2000)
        } catch {
            setError('Não foi possível copiar. Selecione o link e copie manualmente.')
        }
    }

    async function renew() {
        setBusy(true)
        setError(null)
        try {
            setToken((await getFeedToken(true)).token)
        } catch {
            setError('Não foi possível gerar um novo link.')
        } finally {
            setBusy(false)
            setConfirmRenew(false)
        }
    }

    return (
        <Sheet title="Assinar o calendário" onClose={onClose}>
            <div className="space-y-4 text-sm text-zinc-300">
                <p>
                    Acompanhe o <strong className="text-zinc-100">Meu calendário</strong> no Google Agenda, no iPhone ou no Outlook.
                    Novos eventos e mudanças aparecem por lá sozinhos (o app atualiza a cada poucas horas).
                </p>

                {token ? (
                    <>
                        <div className="flex items-center gap-2">
                            <input
                                readOnly
                                value={url}
                                aria-label="Link do calendário"
                                onFocus={(e) => e.target.select()}
                                className="min-w-0 flex-1 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs text-zinc-300 outline-none"
                            />
                            <button type="button" className={BUTTON} onClick={copy}>{copied ? 'Copiado!' : 'Copiar'}</button>
                        </div>

                        <div className="flex flex-wrap gap-2">
                            <a
                                href={`https://calendar.google.com/calendar/r?cid=${encodeURIComponent(webcal)}`}
                                target="_blank"
                                rel="noreferrer"
                                className="rounded-xl bg-red-600 px-3 py-2 text-sm font-semibold text-white transition hover:bg-red-500"
                            >
                                Adicionar ao Google Agenda
                            </a>
                            <a href={webcal} className={BUTTON}>iPhone, Mac ou Outlook</a>
                        </div>

                        <p className="text-xs text-zinc-500">
                            O link é pessoal: quem tiver ele vê os eventos que você vê. Se ele vazar, gere um novo, e o antigo para de funcionar.
                        </p>
                        <button type="button" className={BUTTON} disabled={busy} onClick={() => setConfirmRenew(true)}>Gerar novo link</button>
                    </>
                ) : error ? null : (
                    <p className="text-zinc-500">Gerando link...</p>
                )}

                {error ? <p className="rounded-xl border border-red-900/60 bg-red-950/40 px-3 py-2 text-red-200">{error}</p> : null}
            </div>

            {confirmRenew ? (
                <ConfirmDialog title="Gerar novo link" confirmLabel="Gerar" busy={busy} onCancel={() => setConfirmRenew(false)} onConfirm={renew}>
                    <p>O link atual para de funcionar. Os apps que assinam o calendário por ele precisam ser configurados de novo com o link novo.</p>
                </ConfirmDialog>
            ) : null}
        </Sheet>
    )
}
