import { atuar, bico, bola, chao, foco, gol, impacto, linhaDeBase, linhasDaBola, passagem, poeira, puxarRede, rastro, sombraNoChao, traco, trajeto, urso, valor, velocidade, voo, type Cena, type Gol, type Ponto } from './motor'

const CHUTE = 1.44
const GOL = CHUTE + 0.17

/** The sole rolls the ball back and forth; then the shot, and the knees slide on the court. */
export const heroi = atuar([
    { em: 0, q: [-52, -44], t: 6, h: 10, m: [-30, -62], n: [-78, -60], p: [-28, -23], l: [-58, -5], cn: -1 },
    { em: 0.24, q: [-52, -42], t: 10, h: 14, m: [-66, -50], n: [-28, -66], p: [-46, -23], l: [-58, -5], cm: -0.4, cn: 1 },
    { em: 0.46, q: [-50, -44], t: 4, h: 8, m: [-28, -64], n: [-76, -62], p: [-24, -24], l: [-58, -5], cm: 1, cn: -1 },
    { em: 0.62, q: [-46, -43], t: 10, m: [-24, -52], n: [-64, -56], p: [-32, -18], l: [-58, -5], cn: -1 },
    { em: 0.76, q: [-38, -42], t: 14, m: [-30, -46], n: [-34, -50], p: [-44, -5], l: [-38, -16], cn: 1 },
    { em: 0.94, q: [-26, -42], t: 8, c: -8, h: 6, b: 0.4, m: [-54, -78], n: [8, -80], p: [-50, -20], l: [-12, -5], cm: -0.6, cn: 0.7 },
    { em: 1.3, q: [-20, -41], t: 0, c: -12, h: 8, b: 0.9, m: [-54, -98], n: [12, -98], p: [-52, -48], l: [-12, -5], cm: -0.6 },
    { em: CHUTE, q: [-14, -42], t: -10, c: 6, h: 10, b: 1, m: [10, -64], n: [-48, -76], p: [2, -11], l: [-12, -5], cm: 1, cn: -1, ap: 10 },
    { em: 1.58, q: [-10, -46], t: -20, c: 8, h: 2, b: 1, m: [12, -58], n: [-54, -90], p: [24, -62], l: [-12, -5], ap: -10 },
    { em: 1.86, q: [0, -42], t: 4, h: -4, m: [8, -50], n: [-6, -52], p: [14, -16], l: [-12, -7], ap: 0, cn: 1 },
    { em: 2.06, q: [8, -26], t: -8, c: -4, h: -16, b: 0.8, m: [30, -70], n: [-20, -60], p: [-14, -5], l: [-8, -5], ap: 60, al: 60, cn: -0.6 },
    { em: 2.5, q: [18, -25], t: -20, c: -8, h: -34, b: 1, m: [42, -74], n: [-28, -86], p: [-4, -5], l: [2, -5], cm: 0.5 },
    { em: 3.1, f: 1, q: [22, -25], t: -22, h: -36, b: 1, m: [46, -76], n: [-24, -88], p: [0, -5], l: [6, -5] },
])

/** The ball under the sole goes where the foot takes it, and stops for the shot, a radius ahead of the toes. */
const chute = heroi(CHUTE)
const parou: Ponto = [bico(chute.peP, chute.pontaP)[0] + 6, -8]
const sola = (t: number): Ponto => [heroi(t).peP[0] + 6, -8]
const rolando = voo(sola(0.6), parou, 0.6, 1, 0)
/** 3 m by 2 m, seen a little from the side. */
const alvo: Gol = { x: 36, lado: 1, alto: 110, largo: 124, fundo: 26 }
const naRede: Ponto = [113, -62]
const vai = voo(parou, naRede, CHUTE, GOL, 0)
const morre = voo(naRede, [110, -7], GOL, GOL + 0.4, 0)
const ondeBola = (t: number): Ponto => (t < 0.6 ? sola(t) : t < 1 ? rolando(t) : t < CHUTE ? parou : t < GOL ? vai(t) : t < GOL + 0.4 ? morre(t) : [110, -7])

const camera = trajeto([[0, 54, -66], [1.36, 54, -66], [1.7, 54, -66], [3.1, 54, -66]])
const perto = valor([[0, 0.84], [0.7, 0.84], [1.36, 0.88], [1.64, 0.83], [3.1, 0.86]])

export const futsal: Cena = {
    dura: 3.1,
    capa: CHUTE + 0.045,
    largo: 276,
    camera: (t) => ({ em: camera(t), perto: perto(t) }),
    tremores: [[CHUTE, 6], [GOL, 3]],
    desenhar(ctx, t) {
        const u = heroi(t)
        foco(ctx, [0, -50], t, passagem(t, 0.9, 1.1) * (1 - passagem(t, CHUTE, CHUTE + 0.1)), 84)
        velocidade(ctx, [30, -50], t, -30, 0.7 * passagem(t, CHUTE, CHUTE + 0.03) * (1 - passagem(t, GOL + 0.1, GOL + 0.4)))
        chao(ctx)
        traco(ctx, `${linhaDeBase(alvo.x, alvo.largo)}`, 1.2, 'rgb(255 255 255 / 0.28)')
        const puxa = puxarRede(t - GOL, 34)
        gol(ctx, alvo, puxa, naRede[1])
        if (t >= CHUTE) {
            if (t < GOL + 0.16) rastro(ctx, ondeBola, t, Math.min(0.14, t - CHUTE), 10)
            bola(ctx, ondeBola(t), 8, ondeBola(t)[0] / 8, linhasDaBola.futebol)
        }
        sombraNoChao(ctx, u.quadril[0], 0, 26)
        poeira(ctx, [-12, 0], t - 0.92, 9)
        poeira(ctx, [0, 0], t - 2.04, 11, -1, 3)
        poeira(ctx, [8, 0], t - 2.26, 9, -1, 5)
        if (t > CHUTE - 0.1 && t < CHUTE + 0.2) rastro(ctx, (s) => { const u = heroi(s); return bico(u.peP, u.pontaP) }, t, 0.15, 11)
        impacto(ctx, parou, t - CHUTE, 42, 3)
        urso(ctx, u)
        if (t < CHUTE) bola(ctx, ondeBola(t), 8, ondeBola(t)[0] / 8, linhasDaBola.futebol)
    },
}
