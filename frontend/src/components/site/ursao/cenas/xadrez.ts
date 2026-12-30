import { atuar, chao, chapa, cores, estilhacos, foco, impacto, limitar, passagem, poeira, rastro, sombraNoChao, traco, trajeto, urso, valor, velocidade, type Cena, type Corpo, type Ponto } from './motor'

const PEGA = 0.62
const MATE = 1.5

/** The hand that thinks, the queen up in the air, and the blow that makes the king fall. It is the far hand that plays: up in the air, it goes behind the head and not in front of the face. */
export const heroi = atuar([
    { em: 0, q: [-46, -40], t: 20, c: 8, h: 14, m: [-6, -70], n: [2, -54], p: [-18, -5], l: [-8, -5] },
    { em: 0.3, f: 0.6, q: [-46, -40], t: 22, c: 8, h: 18, m: [-5, -68], n: [6, -56] },
    { em: PEGA, q: [-41, -41], t: 24, c: 2, h: 12, b: 0, m: [-2, -58], n: [13, -79] },
    { em: 0.88, q: [-42, -50], t: 6, c: -4, h: -4, b: 0.6, m: [2, -56], n: [2, -108] },
    { em: 1.34, q: [-40, -55], t: -2, c: -10, h: 2, b: 1, m: [2, -56], n: [2, -118], p: [-18, -5], l: [-8, -5] },
    { em: MATE, q: [-32, -53], t: 32, c: 10, h: 16, b: 1, m: [6, -54], n: [31, -79] },
    { em: 1.7, q: [-31, -53], t: 34, c: 8, h: 10, b: 1, m: [6, -54], n: [31, -78] },
    { em: 2.1, q: [-30, -52], t: 26, c: 0, h: -4, b: 0.8, m: [6, -54], n: [20, -64] },
    { em: 2.5, q: [-30, -50], t: 18, c: -8, h: -14, b: 1, m: [4, -54], n: [12, -56], p: [-18, -5], l: [-8, -5] },
    { em: 3.1, f: 1, q: [-30, -50], t: 17, c: -10, h: -18, b: 1 },
])

const pecas = {
    peao: 'M-7 0H7L5 -4Q3 -8 3 -13H-3Q-3 -8 -5 -4ZM-4.6 -17a4.6 4.6 0 1 0 9.2 0a4.6 4.6 0 1 0 -9.2 0Z',
    torre: 'M-8 0H8L6 -4V-16H-6V-4ZM-8 -16H8V-25H4V-21H2V-25H-2V-21H-4V-25H-8Z',
    rei: 'M-9 0H9L7 -5Q5 -12 6 -21H-6Q-5 -12 -7 -5ZM-9 -30Q-9 -23 -6 -21H6Q9 -23 9 -30Q4 -32 1.6 -28V-32H5V-35H1.6V-39H-1.6V-35H-5V-32H-1.6V-28Q-4 -32 -9 -30Z',
    rainha: 'M-9 0H9L7 -5Q5 -12 6 -20H-6Q-5 -12 -7 -5ZM-6 -20L-11 -33L-5 -27L0 -37L5 -27L11 -33L6 -20Z',
} as const

/** A piece on the board: its place, how it jumps with the blow, and where it falls to. */
export function peca(ctx: CanvasRenderingContext2D, qual: keyof typeof pecas, [x, y]: Ponto, giro: number, preta: boolean, tamanho = 1) {
    ctx.save()
    ctx.translate(x, y)
    ctx.rotate(giro)
    ctx.scale(tamanho, tamanho)
    const d = new Path2D(pecas[qual])
    traco(ctx, d, 3.4, preta ? cores.branco : cores.preto)
    ctx.fillStyle = cores.preto
    ctx.fill(d)
    ctx.clip(d)
    ctx.translate(-2.4, -1.4)
    ctx.fillStyle = preta ? '#2b2b2b' : cores.branco
    ctx.fill(d)
    ctx.restore()
}

const MESA = -52
/** Where the foot of the queen points to in the hand, in radians: down, and a little ahead when it is up in the air. */
const cabo = valor([[0, 1.57], [PEGA, 1.57, 1], [0.9, 1.3], [1.34, 1.2, 0.6], [MATE, 1.5], [1.6, 1.57]])
const pegada = (u: Corpo, a: number): Ponto => [u.maoL[0] + Math.cos(a) * 25, u.maoL[1] + Math.sin(a) * 25]
const camera = trajeto([[0, -4, -72], [0.6, 2, -72], [0.9, 8, -80], [1.34, 8, -82], [MATE, 18, -78], [2.2, 28, -72], [3.1, 28, -72]])
const perto = valor([[0, 1], [0.6, 1.06], [1.34, 0.96], [1.56, 0.9], [3.1, 0.92]])

export const xadrez: Cena = {
    dura: 3.1,
    capa: 1.26,
    camera: (t) => ({ em: camera(t), perto: perto(t) }),
    tremores: [[MATE, 9]],
    desenhar(ctx, t) {
        const u = heroi(t)
        const tau = t - MATE
        foco(ctx, [-14, -112], t, passagem(t, 0.8, 0.95) * (1 - passagem(t, MATE - 0.06, MATE + 0.04)), 82)
        velocidade(ctx, [10, -90], t, 60, 0.8 * passagem(t, MATE - 0.08, MATE) * (1 - passagem(tau, 0.1, 0.35)))
        chao(ctx)
        sombraNoChao(ctx, 40, 0, 62)
        sombraNoChao(ctx, -40, 0, 26)
        traco(ctx, 'M-48 -26V0M-62 0H-34', 7.4, cores.preto)
        traco(ctx, 'M-48 -26V0M-62 0H-34', 3.4)
        chapa(ctx, 'M-66 -30H-28V-24H-66Z', cores.branco, 3.4)
        urso(ctx, u)
        // Table and board.
        traco(ctx, 'M40 -44V-4M18 0H62', 8.6, cores.preto)
        traco(ctx, 'M40 -44V-4M18 0H62', 4.4)
        chapa(ctx, 'M-8 -48H92V-42H-8Z', cores.branco, 3.4)
        chapa(ctx, 'M-4 -52H88V-48H-4Z', cores.preto, 2.4)
        for (let i = 0; i < 4; i++) chapa(ctx, `M${-4 + i * 23} -52h11.5v4h-11.5Z`, cores.branco)
        impacto(ctx, [32, MESA], tau, 52, 4)
        // The pieces jump with the blow, each one its own way.
        const salta = (i: number) => (tau > 0 ? Math.max(0, Math.sin(limitar(tau / 0.42) * Math.PI)) * (12 + 9 * (i % 3)) : 0)
        const balanca = (i: number) => (tau > 0 ? Math.sin(tau * 20 + i) * 0.3 * Math.exp(-tau * 5) : 0)
        peca(ctx, 'torre', [84, MESA - salta(1)], balanca(1), true, 0.86)
        peca(ctx, 'peao', [57, MESA - salta(2)], balanca(2), true, 0.86)
        // The king: it shakes, turns and falls off the table.
        const k = tau < 0.12 ? 0 : tau - 0.12
        const queda = limitar(k / 0.62)
        const rei: Ponto = [70 + 48 * queda, queda < 1 ? MESA - 74 * queda * (1 - queda) * 1.6 + 49 * queda * queda : -3 - Math.abs(Math.sin((k - 0.62) * 12)) * 9 * Math.exp(-(k - 0.62) * 7)]
        if (k > 0 && k < 0.7) rastro(ctx, (s) => { const q = limitar((s - MATE - 0.12) / 0.62); return [70 + 48 * q, MESA - 10 - 74 * q * (1 - q) * 1.6 + 49 * q * q] }, t, 0.14, 7, cores.branco, 0.5)
        peca(ctx, 'rei', rei, tau < 0 ? 0 : tau < 0.12 ? Math.sin(tau * 60) * 0.12 : queda * 4.7, true)
        poeira(ctx, [118, 0], tau - 0.74, 9)
        // The queen: on the board, in the hand, and on the board again.
        const dama: Ponto = t < PEGA ? [13, MESA] : t < MATE ? pegada(u, cabo(t)) : [32, MESA]
        const giro = t < PEGA || t >= MATE ? 0 : Math.atan2(-Math.cos(cabo(t)), Math.sin(cabo(t)))
        if (t > MATE - 0.12 && t < MATE + 0.1) rastro(ctx, (s) => (s < MATE ? pegada(heroi(s), cabo(s)) : [32, MESA - 6]), t, 0.13, 12)
        peca(ctx, 'rainha', dama, giro, false, 1.08)
        estilhacos(ctx, [32, MESA], tau, { n: 26, forca: 240, abertura: 170, tamanho: 3.6, forma: 'caco', semente: 5 })
    },
}
