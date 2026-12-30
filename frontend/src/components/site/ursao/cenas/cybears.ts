import { acaso, atuar, chao, chapa, cores, estilhacos, foco, impacto, levar, limitar, passagem, poeira, sombraNoChao, traco, trajeto, urso, valor, velocidade, type Cena, type Ponto } from './motor'

const TECLA = 1.42

/** Hands too fast to see, the last key, and the screen that cannot hold it. The hand of the last key is the far one: it goes up behind the head. */
const base = atuar([
    { em: 0, q: [-34, -44], t: 12, h: 4, m: [4, -60], n: [14, -60], p: [-6, -5], l: [6, -5] },
    { em: 0.6, q: [-32, -44], t: 20, h: 2, b: 0.4 },
    { em: 0.9, q: [-32, -44], t: 24, h: 0, b: 0.8 },
    { em: 1.02, q: [-34, -46], t: 4, c: -6, h: -8, b: 1, m: [4, -58], n: [-2, -128], cn: -0.4 },
    { em: 1.32, q: [-34, -46], t: 0, c: -10, h: -10, b: 1, n: [-6, -132] },
    { em: TECLA, q: [-30, -44], t: 26, c: 8, h: 10, b: 1, m: [2, -60], n: [10, -58], cn: 1 },
    { em: 1.58, q: [-34, -46], t: 2, c: -4, h: -6, b: 1, m: [16, -72], n: [14, -76] },
    { em: 1.76, q: [-20, -70], t: -6, c: -8, h: -20, b: 1, m: [-56, -92], n: [20, -130], p: [-32, -28], l: [-10, -32], cm: -0.6, cn: 0.5 },
    { em: 1.96, q: [-18, -76], t: -8, c: -12, h: -28, b: 1, m: [-60, -128], n: [32, -150], p: [-34, -34], l: [0, -40] },
    { em: 2.24, q: [-18, -42], t: 2, c: -4, h: -20, b: 0.9, m: [-54, -92], n: [32, -108], p: [-36, -5], l: [-4, -5] },
    { em: 2.6, q: [-18, -45], t: -8, c: -10, h: -30, b: 1, m: [-60, -98], n: [30, -126] },
    { em: 3.1, f: 1, q: [-18, -44], t: -10, c: -10, h: -34, b: 1, m: [-62, -100], n: [30, -130] },
])
const heroi = (t: number) => {
    const u = base(t)
    // The hands on the keys: each one at its own beat, faster and faster.
    const forca = t < 0.96 ? 1 : 0
    if (forca) {
        const ritmo = 34 + 26 * passagem(t, 0.2, 0.9)
        const tecla = (p: Ponto, onda: (a: number) => number): Ponto => [p[0] + 5 * onda(t * ritmo * 0.55), p[1] - 7 * Math.abs(onda(t * ritmo))]
        return levar(levar(u, 'P', tecla(u.maoP, Math.sin)), 'L', tecla(u.maoL, Math.cos))
    }
    return u
}

/** Headset, on the head: the band, the ear and the microphone. */
function fone(ctx: CanvasRenderingContext2D) {
    traco(ctx, 'M-5 3C-9 -6 -7 -15 0 -16', 7, cores.preto)
    traco(ctx, 'M-5 3C-9 -6 -7 -15 0 -16', 3)
    chapa(ctx, 'M-10 -4H-1Q3 -4 3 0V6Q3 10 -1 10H-6Q-10 10 -10 6Z', cores.vermelho, 3)
    traco(ctx, 'M-2 8Q4 16 14 12', 1.8, cores.preto)
}

const tela: Ponto = [58, -88]
const camera = trajeto([[0, 2, -64], [0.9, 6, -72], [1.3, 0, -80], [TECLA, 6, -76], [1.9, 6, -95], [2.4, 4, -72], [3.1, 2, -72]])
const perto = valor([[0, 0.96], [0.9, 1.1], [1.36, 1.04], [1.6, 0.88], [2, 0.86], [2.4, 0.9], [3.1, 0.96]])

export const cybears: Cena = {
    dura: 3.1,
    capa: 1.94,
    camera: (t) => ({ em: camera(t), perto: perto(t) }),
    tremores: [[TECLA, 9]],
    desenhar(ctx, t) {
        const u = heroi(t)
        const tau = t - TECLA
        foco(ctx, [-10, -96], t, passagem(t, 0.95, 1.05) * (1 - passagem(t, TECLA, TECLA + 0.1)), 80)
        // The light of the screen on the room, that blinks with the game.
        const luz = tau < 0 ? 0.1 + 0.1 * acaso(Math.floor(t * 14)) + 0.1 * passagem(t, 0.2, 0.9) : 0.75 * (1 - limitar(tau / 0.5))
        ctx.fillStyle = `rgb(255 255 255 / ${luz})`
        ctx.beginPath()
        ctx.moveTo(tela[0] - 6, tela[1] - 26)
        ctx.lineTo(-190, -210)
        ctx.lineTo(-190, 30)
        ctx.lineTo(tela[0] - 6, tela[1] + 24)
        ctx.fill()
        velocidade(ctx, [-20, -90], -t, 0, 0.8 * passagem(t, TECLA, TECLA + 0.03) * (1 - passagem(tau, 0.2, 0.6)))
        chao(ctx)
        sombraNoChao(ctx, -40, 0, 30)
        sombraNoChao(ctx, 40, 0, 46)
        // The chair, that rolls away when it gets up.
        const foge = tau > 0.2 ? 116 * (1 - Math.exp(-(tau - 0.2) * 5)) : 0
        ctx.save()
        ctx.translate(-36 - foge, 0)
        ctx.rotate(foge ? -0.16 * Math.sin(Math.min(tau * 4, 3.1)) : 0)
        traco(ctx, 'M0 -30V-10M-16 -4L0 -10L16 -4', 7.4, cores.preto)
        traco(ctx, 'M0 -30V-10M-16 -4L0 -10L16 -4', 3.4)
        chapa(ctx, 'M-22 -36H18Q22 -36 22 -32V-29H-22Z', cores.preto, 0)
        chapa(ctx, 'M-20 -34L-30 -112Q-31 -118 -25 -118Q-19 -118 -18 -112L-10 -34Z', cores.fechado, 3.4)
        ctx.restore()
        // Desk, keyboard and screen.
        const pulo = tau > 0 ? Math.abs(Math.sin(tau * 18)) * 9 * Math.exp(-tau * 6) : 0
        const mesa = () => {
            chapa(ctx, 'M-8 -50H92V-43H-8Z', cores.branco, 3.4)
            traco(ctx, 'M84 -43V0M20 -43V0', 7, cores.preto)
            traco(ctx, 'M84 -43V0M20 -43V0', 3.2)
            chapa(ctx, `M-4 ${-54 - pulo}H30V${-50 - pulo}H-4Z`, cores.preto, 1.6)
        }
        ctx.save()
        ctx.translate(tau > 0 ? 10 * Math.exp(-tau * 5) * Math.sin(tau * 30) : 0, 0)
        traco(ctx, 'M66 -50V-64M54 -50H78', 7.4, cores.preto)
        traco(ctx, 'M66 -50V-64M54 -50H78', 3.4)
        chapa(ctx, 'M56 -120L66 -122V-60L56 -58Z', cores.branco, 3.4)
        chapa(ctx, 'M66 -118Q74 -92 66 -64Z', cores.preto, 3)
        ctx.restore()
        impacto(ctx, tela, tau, 66, 6)
        urso(ctx, u, { naCabeca: () => fone(ctx) })
        mesa()
        if (t < 0.96) for (let i = 0; i < 5; i++) {
            // Keys that jump.
            const k = (t * 5 + i / 5) % 1
            chapa(ctx, `M${4 + i * 5} ${-56 - 34 * k + 26 * k * k}h3.4v3.4h-3.4Z`, `rgb(255 255 255 / ${1 - k})`)
        }
        impacto(ctx, [6, -54], tau, 26, 9)
        estilhacos(ctx, tela, tau, { n: 64, forca: 330, angulo: 190, abertura: 150, tamanho: 6, dura: 1.3, peso: 190, forma: 'quadrado', semente: 3 })
        estilhacos(ctx, tela, tau - 0.12, { n: 40, forca: 260, angulo: 200, abertura: 170, tamanho: 4, dura: 1.4, peso: 150, forma: 'quadrado', semente: 8 })
        poeira(ctx, [-28, 0], t - 2.22, 12)
    },
}
