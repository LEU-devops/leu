/** Public Cloudflare Turnstile key. Empty in development: the widget is skipped and the backend accepts it. */
export const chaveTurnstile: string | undefined = import.meta.env.VITE_TURNSTILE_SITE_KEY || undefined
