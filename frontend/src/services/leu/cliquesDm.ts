/**
 * POST /cliques-dm: one more click on "Chamar na DM" of a team. It sends only the id of the team and waits for nothing:
 * if it fails, the conversation opens the same way. `keepalive` finishes it even when the phone goes to the Instagram app.
 * Always goes to the API, as the contact form.
 */
export function contarCliqueDm(time: string): void {
    const base = import.meta.env.VITE_API_URL ?? '/api'
    fetch(`${base}/cliques-dm`, {
        method: 'POST',
        keepalive: true,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ time }),
    }).catch(() => {})
}
