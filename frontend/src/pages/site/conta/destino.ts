import type { Location } from 'react-router-dom'

/**
 * Where to go after logging in: the page that asked for it (`state.de` from RotaProtegida,
 * `?redirect=` from the competition app) or the home page. Only paths of this site.
 */
export function destinoAposEntrar(location: Location): string {
    const de: unknown = (location.state as { de?: unknown } | null)?.de ?? new URLSearchParams(location.search).get('redirect')
    if (typeof de !== 'string' || !de.startsWith('/')) return '/'
    const url = new URL(de, window.location.origin) // "//other.site" and "/\other.site" leave this origin
    return url.origin === window.location.origin ? url.pathname + url.search + url.hash : '/'
}
