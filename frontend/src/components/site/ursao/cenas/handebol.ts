import { atuar, bola, chao, foco, gol, impacto, linhaDeBase, linhasDaBola, mais, passagem, poeira, puxarRede, rastro, sombraNoChao, traco, trajeto, urso, valor, velocidade, voo, type Cena, type Gol, type Ponto } from './motor'

const SOLTA = 1.42
const QUICA = SOLTA + 0.12
const GOL = QUICA + 0.12

/** The dive: the whole body flies to the goal, and the ball leaves the hand before the belly gets to the floor. */
const heroi = atuar([
    { em: 0, q: [-126, -42], t: 20, h: 0, m: [-148, -56], n: [-102, -70], p: [-108, -9], l: [-146, -18] },
    { em: 0.06, q: [-117, -41], t: 21, m: [-136, -52], n: [-98, -64], p: [-104, -5], l: [-138, -26] },
    { em: 0.22, q: [-96, -40], t: 24, m: [-92, -52], n: [-92, -50], p: [-104, -5], l: [-96, -24] },
    { em: 0.34, q: [-78, -41], t: 28, h: -4, m: [-74, -68], n: [-46, -76], p: [-104, -10], l: [-62, -5] },
    { em: 0.5, q: [-58, -46], t: 40, h: -14, m: [-68, -84], n: [-12, -86], p: [-76, -30], l: [-62, -7], cm: -0.6 },
    { em: 0.74, q: [-42, -74], t: 58, c: -8, h: -2, b: 0.5, m: [-40, -122], n: [18, -100], p: [-78, -56], l: [-72, -46], cm: -0.8, cn: 0.6 },
    { em: 1.26, q: [-22, -82], t: 64, c: -14, h: 0, b: 1, m: [-18, -132], n: [42, -108], p: [-62, -80], l: [-58, -62], cm: -0.8 },
    { em: SOLTA, q: [-14, -76], t: 74, c: 6, h: 10, b: 1, m: [50, -100], n: [18, -58], p: [-56, -74], l: [-52, -56], cm: -0.4, cn: 1 },
    { em: 1.56, q: [-8, -64], t: 82, c: 8, h: 10, b: 0.8, m: [56, -46], n: [40, -36], p: [-50, -68], l: [-48, -50], cm: 0.4 },
    { em: 1.8, q: [2, -17], t: 82, c: -6, h: 0, b: 0.4, m: [62, -8], n: [66, -10], p: [-38, -30], l: [-36, -14], cm: 0.8, jp: 1, jl: 1 },
    { em: 2.2, q: [18, -15], t: 74, c: -14, h: -12, b: 0.6, m: [74, -7], n: [78, -8], p: [-24, -14], l: [-24, -8], jp: 0.6, jl: 0.6 },
    { em: 2.6, q: [22, -15], t: 60, c: -24, h: -26, b: 1, m: [62, -7], n: [72, -74], p: [-20, -10], l: [-20, -7] },
    { em: 3, f: 1, q: [23, -15], t: 58, c: -24, h: -30, b: 1, m: [62, -7], n: [71, -78], p: [-19, -10], l: [-19, -7] },
])

const naMao = (t: number): Ponto => { const u = heroi(t); return mais(u.maoP, [3, -8]) }
const solto = naMao(SOLTA)
const quique: Ponto = [84, -4]
/** 3 m by 2 m, as the one of the futsal: it is the same goal. */
const alvo: Gol = { x: 50, lado: 1, alto: 110, largo: 124, fundo: 26 }
const naRede: Ponto = [128, -62]
const desce = voo(solto, quique, SOLTA, QUICA, 0)
const sobe = voo(quique, naRede, QUICA, GOL, 0)
const cai = voo(naRede, [125, -7], GOL, GOL + 0.4, 0)
const ondeBola = (t: number): Ponto => (t < SOLTA ? naMao(t) : t < QUICA ? desce(t) : t < GOL ? sobe(t) : t < GOL + 0.4 ? cai(t) : [125, -7])

const camera = trajeto([[0, 58, -66], [0.6, 58, -68], [1.2, 60, -85], [1.42, 62, -84], [1.7, 62, -70], [3, 62, -66]])
const perto = valor([[0, 0.8], [0.7, 0.8], [1.34, 0.81], [1.62, 0.81], [3, 0.84]])

export const handebol: Cena = {
    dura: 3,
    capa: 1.3,
    largo: 290,
    camera: (t) => ({ em: camera(t), perto: perto(t) }),
    tremores: [[QUICA, 5], [1.78, 5]],
    desenhar(ctx, t) {
        const u = heroi(t)
        foco(ctx, [16, -90], t, passagem(t, 0.7, 0.95) * (1 - passagem(t, SOLTA, SOLTA + 0.1)), 80)
        velocidade(ctx, u.quadril, t, 0, 0.5 * (1 - passagem(t, 0.4, 0.7)) + 0.7 * passagem(t, SOLTA, SOLTA + 0.03) * (1 - passagem(t, GOL, GOL + 0.3)))
        chao(ctx)
        traco(ctx, `${linhaDeBase(alvo.x, alvo.largo)}`, 1.4, 'rgb(255 255 255 / 0.28)')
        const puxa = puxarRede(t - GOL, 34)
        const mao = t < SOLTA
        gol(ctx, alvo, puxa, naRede[1])
        impacto(ctx, quique, t - QUICA, 32, 6)
        if (!mao) {
            if (t < GOL + 0.16) rastro(ctx, ondeBola, t, Math.min(0.15, t - SOLTA + 0.04), 9)
            bola(ctx, ondeBola(t), 7.4, t * 12, linhasDaBola.volei)
        }
        sombraNoChao(ctx, u.quadril[0] + 10, -u.quadril[1] - 30, 32)
        poeira(ctx, [-62, 0], t - 0.52, 10, -1)
        poeira(ctx, [28, 0], t - 1.78, 14)
        poeira(ctx, [30, 0], t - 2, 9, -1, 4)
        urso(ctx, u, { bracoAtras: t > 0.6 && t < SOLTA - 0.06, naMao: () => { if (mao) bola(ctx, naMao(t), 7.4, 0.8, linhasDaBola.volei) } })
    },
}
