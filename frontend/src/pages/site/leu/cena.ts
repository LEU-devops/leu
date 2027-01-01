/** What happens at the point, the same in the plays of the court (useJogada.ts) and in the button football (botao/mesa.ts). Times in ms, inside an animation of `fim` ms. */

export const PASSO = 'cubic-bezier(0.45,0,0.35,1)'
export const SOBE = 'cubic-bezier(0.2,0.6,0.4,1)'
export const DESCE = 'cubic-bezier(0.6,0,0.8,0.4)'
/** The shout in the centre, from the point on. */
export const GRITO = 1000
/** How big the shield gets at the top of the jump of the finish. */
export const ALTO = 1.5

/** A part of the scene (CenaDoPonto.tsx). */
export const parte = (quadra: HTMLElement, nome: 'estouro' | 'grito') => quadra.querySelector<HTMLElement | SVGElement>(`[data-cena="${nome}"]`)

/** Strokes leave the place of the point (`onde`, a CSS translate), the centre shouts, `espera` ms later, and the lines of the court shake. */
export function estourar(quadra: HTMLElement, onde: string, ponto: number, fim: number, espera = 0): (Animation | undefined)[] {
    const em = (ms: number) => ms / fim
    const grita = ponto + espera
    const some = grita + GRITO
    const estouro = parte(quadra, 'estouro')
    const treme = [[0, 0], [6, -4], [-5, 4], [4, 3], [-3, -2], [2, 1], [0, 0]].map(([x, y], i) => ({ transform: `translate(${x}px, ${y}px)`, offset: em(ponto + i * 55) }))
    return [
        estouro?.animate([{ translate: onde, opacity: 1 }, { translate: onde, opacity: 1 }], fim),
        ...[...(estouro?.children ?? [])].map((r) => r.animate([
            { strokeDashoffset: 1.02, offset: 0 },
            { strokeDashoffset: 1.02, offset: em(ponto - 20), easing: SOBE },
            { strokeDashoffset: 0, offset: em(ponto + 180), easing: PASSO },
            { strokeDashoffset: -1.02, offset: em(ponto + 560) },
            { strokeDashoffset: -1.02, offset: 1 },
        ], fim)),
        parte(quadra, 'grito')?.animate([
            { opacity: 0, scale: 2.4, offset: 0 },
            { opacity: 0, scale: 2.4, offset: em(grita), easing: SOBE },
            { opacity: 1, scale: 1, offset: em(grita + 200) },
            { opacity: 1, scale: 1.06, offset: em(some - 160), easing: DESCE },
            { opacity: 0, scale: 0.9, offset: em(some) },
            { opacity: 0, scale: 0.9, offset: 1 },
        ], fim),
        ...[...quadra.querySelectorAll('[data-treme]')].map((el) => el.animate([{ transform: 'none', offset: 0 }, ...treme, { transform: 'none', offset: 1 }], fim)),
    ]
}

/** Who scores leaves the floor, hangs in the air, turns `giro` degrees and lands. After the landing, two hops. */
export function saltar(desenho: Element | null | undefined, [sai, pousa]: readonly [number, number], giro: number, fim: number): Animation | undefined {
    const em = (ms: number) => ms / fim
    return desenho?.animate([
        { scale: 1, rotate: '0deg', offset: 0 },
        { scale: 1, rotate: '0deg', offset: em(sai), easing: SOBE },
        { scale: ALTO, rotate: `${giro * 0.4}deg`, offset: em(sai + (pousa - sai) * 0.4), easing: 'linear' },
        { scale: ALTO * 0.97, rotate: `${giro * 0.8}deg`, offset: em(sai + (pousa - sai) * 0.8), easing: DESCE },
        { scale: 1, rotate: `${giro}deg`, offset: em(pousa), easing: SOBE },
        { scale: 1.22, rotate: `${giro - 10}deg`, offset: em(pousa + 170), easing: DESCE },
        { scale: 1, rotate: `${giro}deg`, offset: em(pousa + 340), easing: SOBE },
        { scale: 1.14, rotate: `${giro + 8}deg`, offset: em(pousa + 490), easing: DESCE },
        { scale: 1, rotate: `${giro}deg`, offset: em(pousa + 640) },
        { scale: 1, rotate: `${giro}deg`, offset: 1 },
    ], fim)
}
