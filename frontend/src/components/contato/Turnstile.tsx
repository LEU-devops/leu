import { useEffect, useRef } from 'react'
import { chaveTurnstile } from '../../lib/turnstile'

interface TurnstileApi {
    render: (el: HTMLElement, opcoes: { sitekey: string; theme: 'dark' | 'light'; callback: (token: string) => void; 'expired-callback': () => void; 'error-callback': () => void }) => string
    remove: (id: string) => void
}
declare global {
    interface Window {
        turnstile?: TurnstileApi
    }
}

const SCRIPT = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit'

function carregarScript(): Promise<void> {
    if (window.turnstile) return Promise.resolve()
    return new Promise((resolve, reject) => {
        let script = document.querySelector<HTMLScriptElement>(`script[src="${SCRIPT}"]`)
        if (!script) {
            script = document.createElement('script')
            script.src = SCRIPT
            script.async = true
            document.head.appendChild(script)
        }
        script.addEventListener('load', () => resolve())
        script.addEventListener('error', () => reject(new Error('Turnstile did not load')))
    })
}

/** Cloudflare Turnstile widget. Renders nothing without VITE_TURNSTILE_SITE_KEY (development). */
export default function Turnstile({ onToken, tema = 'dark' }: { onToken: (token: string) => void; tema?: 'dark' | 'light' }) {
    const caixa = useRef<HTMLDivElement>(null)
    const retorno = useRef(onToken)
    useEffect(() => { retorno.current = onToken })

    useEffect(() => {
        const chave = chaveTurnstile
        if (!chave || !caixa.current) return
        let id: string | undefined
        let cancelado = false
        carregarScript().then(() => {
            if (cancelado || !caixa.current || !window.turnstile) return
            id = window.turnstile.render(caixa.current, {
                sitekey: chave,
                theme: tema,
                callback: (token) => retorno.current(token),
                'expired-callback': () => retorno.current(''),
                'error-callback': () => retorno.current(''),
            })
        }).catch(() => retorno.current(''))
        return () => {
            cancelado = true
            if (id) window.turnstile?.remove(id)
        }
    }, [tema])

    if (!chaveTurnstile) return null
    return <div ref={caixa} />
}
