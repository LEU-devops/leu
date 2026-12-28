import { atuar, chao, cores, estilhacos, foco, impacto, passagem, poeira, sombraNoChao, tintaRival, traco, trajeto, urso, valor, velocidade, type Cena, type Corpo } from './motor'

const CAI = 1.5

/** Ippon: the hips go under, the rival turns over the back and falls on it. Then, the bow. */
const heroi = atuar([
    { em: 0, q: [6, -44], t: 4, h: 0, m: [-6, -84], n: [30, -78], p: [-8, -5], l: [22, -5], cm: 1 },
    { em: 0.24, q: [8, -34], t: 14, c: 6, h: 10, b: 0.3, m: [12, -96], n: [26, -82], p: [-4, -5], l: [24, -5] },
    { em: 0.48, q: [4, -37], t: 44, c: 12, h: 24, b: 0.7, m: [44, -84], n: [46, -76], cm: 0.8 },
    { em: 0.72, q: [-2, -43], t: 66, c: 14, h: 40, b: 1, m: [52, -72], n: [56, -66], p: [-10, -5], l: [18, -5] },
    { em: 1.22, q: [-6, -44], t: 76, c: 16, h: 46, b: 1, m: [54, -60], n: [58, -56] },
    { em: CAI, q: [-8, -40], t: 78, c: 14, h: 40, b: 1, m: [44, -26], n: [48, -22], p: [-10, -5], l: [18, -5] },
    { em: 1.8, q: [-10, -40], t: 60, c: 10, h: 20, b: 0.6, m: [38, -32], n: [34, -30], p: [-17, -12], l: [18, -5] },
    { em: 1.98, q: [-14, -43], t: 26, c: 4, h: 8, b: 0.3, m: [16, -48], n: [12, -48], p: [-22, -5], l: [2, -14] },
    { em: 2.16, f: 0.5, q: [-20, -46], t: -2, c: -2, h: 0, b: 0, m: [-6, -58], n: [-2, -58], p: [-22, -5], l: [-10, -5] },
    { em: 2.54, q: [-24, -46], t: 40, c: 8, h: 40, m: [6, -44], n: [10, -44] },
    { em: 2.8, q: [-24, -46], t: 42, c: 8, h: 42 },
    { em: 3.2, f: 1, q: [-22, -46], t: 0, c: -2, h: -4, m: [-8, -56], n: [-4, -56] },
])
const rival = atuar([
    { em: 0, q: [-30, -45], t: 8, h: 0, m: [6, -88], n: [10, -86], p: [-44, -5], l: [-20, -5] },
    { em: 0.24, q: [-26, -50], t: 24, h: 4, m: [16, -94], n: [20, -90], p: [-42, -8], l: [-18, -8] },
    { em: 0.48, q: [-26, -86], t: 78, c: 8, h: 40, b: 0.6, m: [38, -92], n: [40, -86], p: [-66, -72], l: [-58, -56] },
    { em: 0.72, q: [-6, -120], t: 122, c: 6, h: 90, b: 1, m: [46, -80], n: [48, -76], p: [-42, -142], l: [-36, -124] },
    { em: 1.22, q: [18, -126], t: 160, c: 6, h: 130, b: 1, m: [50, -68], n: [52, -64], p: [-2, -164], l: [16, -168] },
    { em: 1.38, q: [58, -92], t: 216, c: 6, h: 190, b: 1, m: [50, -42], n: [48, -40], p: [92, -118], l: [98, -104] },
    { em: CAI, q: [82, -15], t: 266, c: 4, h: 258, b: 1, m: [54, -18], n: [38, -12], p: [122, -26], l: [118, -14] },
    { em: 1.62, q: [84, -20], t: 262, c: 14, h: 262, b: 1, m: [66, -48], n: [40, -30], p: [116, -56], l: [120, -44] },
    { em: 1.84, f: 1, q: [84, -14], t: 268, c: 0, h: 266, b: 0.3, m: [87, -7], n: [20, -8], p: [122, -8], l: [126, -6] },
])

/** The gi: lapels, belt and its two ends. */
function quimono(ctx: CanvasRenderingContext2D, u: Corpo, cor: string, linha: string, t: number) {
    const a = (u.inclinacao * Math.PI) / 180
    const em = (x: number, y: number) => {
        const [bx, by] = [u.quadril[0] * 0.45 + u.cintura[0] * 0.55, u.quadril[1] * 0.45 + u.cintura[1] * 0.55]
        return `${(bx + x * Math.cos(a) - y * Math.sin(a)).toFixed(1)} ${(by + x * Math.sin(a) + y * Math.cos(a)).toFixed(1)}`
    }
    traco(ctx, `M${em(4, -29)}Q${em(12, -16)} ${em(6, 0)}`, 2.2, linha)
    const v = Math.sin(t * 14) * 3
    const pontas = `M${em(10, 0)}Q${em(9 + v, 8)} ${em(4 + v, 17)}M${em(10, 0)}Q${em(15 + v, 7)} ${em(14 - v, 16)}`
    traco(ctx, pontas, 7, linha)
    traco(ctx, pontas, 4, cor)
    traco(ctx, `M${em(-13, -1)}Q${em(0, 4)} ${em(13, -1)}`, 8.6, linha)
    traco(ctx, `M${em(-13, -1)}Q${em(0, 4)} ${em(13, -1)}`, 5.4, cor)
}

const camera = trajeto([[0, -2, -60], [0.4, 0, -72], [0.8, 4, -106], [1.22, 10, -108], [CAI, 36, -72], [2.1, 38, -66], [3.2, 36, -66]])
const perto = valor([[0, 0.98], [0.5, 0.9], [0.8, 0.78], [1.24, 0.8], [CAI + 0.04, 0.86], [3.2, 0.9]])

export const judo: Cena = {
    dura: 3.2,
    capa: 1.06,
    camera: (t) => ({ em: camera(t), perto: perto(t) }),
    tremores: [[CAI, 10]],
    desenhar(ctx, t) {
        const u = heroi(t)
        const r = rival(t)
        const tau = t - CAI
        foco(ctx, [12, -92], t, passagem(t, 0.55, 0.8) * (1 - passagem(t, 1.24, 1.36)), 84)
        velocidade(ctx, [50, -80], t, 58, 0.75 * passagem(t, 1.24, 1.32) * (1 - passagem(t, CAI, CAI + 0.25)))
        chao(ctx)
        // Tatami: the mats jump with the fall.
        let tatame = ''
        for (let i = -4; i < 7; i++) {
            const pulo = tau > 0 ? Math.max(0, Math.sin((tau - Math.abs(i - 2) * 0.04) * 16)) * 7 * Math.exp(-tau * 7) : 0
            tatame += `M${i * 40} ${-14 - pulo}H${i * 40 + 38}M${i * 40} ${-14 - pulo}L${i * 40 + 110} 26`
        }
        traco(ctx, tatame, 1.8, 'rgb(255 255 255 / 0.5)')
        sombraNoChao(ctx, u.quadril[0], 0, 30)
        sombraNoChao(ctx, r.quadril[0] - 6, -r.quadril[1] - 20, 40)
        impacto(ctx, [70, -8], tau, 62, 4)
        urso(ctx, r, { tinta: tintaRival, roupa: (v) => quimono(ctx, v, cores.preto, cores.branco, t) })
        urso(ctx, u, { bracoAtras: t < 1.62, roupa: (v) => quimono(ctx, v, cores.preto, cores.branco, t) })
        poeira(ctx, [70, 0], tau, 18, 0, 2)
        poeira(ctx, [100, 0], tau - 0.03, 13, 1, 6)
        estilhacos(ctx, [70, -4], tau, { n: 20, forca: 230, abertura: 160, tamanho: 3.4, forma: 'caco' })
    },
}
