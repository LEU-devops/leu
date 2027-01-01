/**
 * Whether the match has sound (Som.tsx), and the one audio context of the page. The choice lasts while the page is open: nothing is
 * kept in the browser. Browsers only let sound begin after a touch, a click or a key.
 */
let ligado = true
let ctx: AudioContext | null = null
let sono = 0
const ouvintes = new Set<() => void>()

export const somLigado = () => ligado
export const ouvirSom = (f: () => void) => {
    ouvintes.add(f)
    return () => { ouvintes.delete(f) }
}

/** The context, or null while nothing can be heard. */
export const contexto = () => (ligado && ctx?.state === 'running' ? ctx : null)

/** In a click, before the match opens, and in any touch while it stopped: a call or the lock of the phone stop it too. */
export function acordar() {
    window.clearTimeout(sono)
    if (!ligado || ctx?.state === 'running' || navigator.userActivation?.hasBeenActive === false) return
    try {
        ctx ??= new AudioContext()
        ctx.resume().catch(() => {})
    } catch {
        // No sound in this device: the match goes on without it.
    }
}

/** Nobody is playing, or the sound is off: it does not spend battery. After the last sound fades (sons.ts). */
export function dormir() {
    window.clearTimeout(sono)
    sono = window.setTimeout(() => { ctx?.suspend().catch(() => {}) }, 150)
}

export function mudarSom() {
    ligado = !ligado
    if (ligado) acordar()
    ouvintes.forEach((f) => f())
    if (!ligado) dormir()
}
