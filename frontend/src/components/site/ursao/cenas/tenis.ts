import { atuar, bola, chao, cores, disco, foco, impacto, linhaDeBase, linhasDaBola, passagem, poeira, rastro, rede, sombraNoChao, traco, trajeto, urso, valor, velocidade, voo, type Cena, type Corpo, type Ponto } from './motor'

const BATE = 1.44
const CHEGA = BATE + 0.2
const REDE = 50
const LARGO = 112
const linha: Ponto = [128, -8]

/** The serve: the ball goes up, the knees bend, the racket falls behind the back and comes up like a whip. */
const heroi = atuar([
    { em: 0, q: [-44, -45], t: 8, h: 8, m: [-12, -62], n: [-10, -60], p: [-60, -5], l: [-32, -5] },
    { em: 0.3, q: [-44, -43], t: 6, h: 0, m: [-52, -40], n: [-10, -64], p: [-60, -5], l: [-32, -5], cm: -0.4 },
    { em: 0.6, q: [-40, -42], t: -8, c: -6, h: -40, m: [-80, -74], n: [-4, -122], cm: -1, cn: 0.6 },
    { em: 0.9, q: [-36, -36], t: -16, c: -10, h: -54, m: [-78, -80], n: [-4, -130], p: [-58, -5], l: [-30, -5], cm: -1 },
    { em: 1.24, f: 0.6, q: [-34, -34], t: -18, c: -14, h: -56, b: 0.7, m: [-77, -80], n: [-2, -132], cm: -1 },
    { em: 1.36, q: [-24, -58], t: -6, c: -10, h: -48, b: 1, m: [-40, -122], n: [6, -104], p: [-46, -18], l: [-28, -12], cm: -0.8, cn: 1 },
    { em: BATE, q: [-18, -72], t: 2, c: -4, h: -42, b: 1, m: [10, -136], n: [2, -84], p: [-46, -36], l: [-26, -28], cm: 0.2 },
    { em: 1.54, q: [-14, -66], t: 30, c: 12, h: 4, b: 1, m: [22, -92], n: [-18, -70], p: [-50, -44], l: [-16, -22], cm: 0.6 },
    { em: 1.7, q: [-8, -42], t: 34, c: 10, h: 8, m: [-4, -40], n: [-30, -62], p: [-44, -36], l: [-4, -5], cn: -1 },
    { em: 1.9, q: [-2, -42], t: 22, c: 4, h: 2, m: [2, -40], n: [-24, -58], p: [0, -14], l: [-4, -5], cm: 1 },
    { em: 2.04, q: [4, -43], t: 12, h: -4, m: [20, -52], n: [-18, -58], p: [18, -5], l: [-4, -5] },
    { em: 2.4, q: [6, -45], t: -8, c: -8, h: -22, b: 1, m: [32, -96], n: [-34, -62], p: [18, -5], l: [-4, -5], cm: 0.8, cn: -1 },
    { em: 3, f: 1, q: [6, -44], t: -10, h: -26, b: 1, m: [33, -100], n: [-36, -64] },
])
const angulo = valor([[0, -20], [0.3, 60], [0.6, 170], [0.9, 250], [1.24, 252], [1.36, 120], [BATE, 294], [1.54, 372], [1.7, 470], [1.9, 400], [2.04, 350], [2.4, 296], [3, 290]])

/** Racket in the near hand; `giro` is where it points to, in degrees; `corda`, the colour of the strings. */
export function raquete(ctx: CanvasRenderingContext2D, u: Corpo, giro: number, corda: string = cores.branco) {
    ctx.save()
    ctx.translate(u.maoP[0], u.maoP[1])
    ctx.rotate((giro * Math.PI) / 180)
    const aro = new Path2D('M18 0C22 -11 32 -13 40 -11C49 -9 52 -4 52 0C52 4 49 9 40 11C32 13 22 11 18 0Z')
    traco(ctx, 'M0 0H20', 6.4, cores.preto)
    traco(ctx, aro, 7, cores.preto)
    ctx.fillStyle = 'rgb(255 255 255 / 0.3)'
    ctx.fill(aro)
    traco(ctx, 'M26 -9V9M32 -11V11M38 -11V11M44 -9V9M21 -5H50M19 0H52M21 5H50', 0.8, corda)
    traco(ctx, 'M0 0H20', 3)
    traco(ctx, aro, 3.4)
    ctx.restore()
}
const ponta = (t: number): Ponto => { const u = heroi(t); const a = (angulo(t) * Math.PI) / 180; return [u.maoP[0] + Math.cos(a) * 38, u.maoP[1] + Math.sin(a) * 38] }

/** The middle of the strings meets the ball. */
const encontro = ponta(BATE)
const sobe = trajeto([[0, -4, -68], [0.3, -4, -72], [0.52, 0, -124], [0.95, 6, -186], [1.2, 9, -188], [BATE, encontro[0], encontro[1]]])
const vai = voo(encontro, linha, BATE, CHEGA, 0)
const salta = voo(linha, [206, -150], CHEGA, CHEGA + 0.4, 0)
const ondeBola = (t: number) => (t < BATE ? sobe(t) : t < CHEGA ? vai(t) : salta(t))

const camera = trajeto([[0, 30, -80], [0.55, 30, -90], [1, 30, -104], [1.34, 30, -106], [1.7, 30, -88], [2.3, 30, -84], [3, 30, -84]])
const perto = valor([[0, 0.8], [0.6, 0.77], [1.3, 0.79], [1.66, 0.77], [2.4, 0.8], [3, 0.82]])

export const tenis: Cena = {
    dura: 3,
    capa: BATE + 0.005,
    largo: 286,
    camera: (t) => ({ em: camera(t), perto: perto(t) }),
    tremores: [[BATE, 5], [CHEGA, 4]],
    desenhar(ctx, t) {
        const u = heroi(t)
        foco(ctx, [-6, -150], t, passagem(t, 0.75, 1) * (1 - passagem(t, BATE, BATE + 0.1)), 74)
        velocidade(ctx, [50, -90], t, 56, 0.75 * passagem(t, BATE, BATE + 0.03) * (1 - passagem(t, CHEGA, CHEGA + 0.25)))
        chao(ctx)
        traco(ctx, `${linhaDeBase(REDE, LARGO, 1, 10)}`, 1.4, 'rgb(255 255 255 / 0.3)')
        impacto(ctx, linha, t - CHEGA, 28, 8)
        if (t > BATE) {
            if (t < CHEGA + 0.12) rastro(ctx, ondeBola, t, Math.min(0.15, t - BATE), 7)
            if (t < CHEGA + 0.4) bola(ctx, ondeBola(t), 5, t * 12, linhasDaBola.costura)
        }
        poeira(ctx, [linha[0], -4], t - CHEGA, 10, 1, 3)
        // The mark on the line: nobody gets there.
        if (t > CHEGA) disco(ctx, linha, 3, cores.branco, 0)
        // 1.07 m at the posts and 0.91 m in the middle.
        rede(ctx, REDE, { topo: 59, base: 1, largo: LARGO, desce: 10, cede: 7 })
        sombraNoChao(ctx, u.quadril[0], -u.quadril[1] - 45)
        poeira(ctx, [-34, 0], t - 1.32, 8)
        poeira(ctx, [-2, 0], t - 1.7, 9)
        if (t > BATE - 0.12 && t < BATE + 0.32) rastro(ctx, ponta, t, 0.13, 12, cores.branco, 0.6)
        impacto(ctx, encontro, t - BATE, 34, 7)
        urso(ctx, u, { naMao: (v) => raquete(ctx, v, angulo(t)) })
        if (t <= BATE) bola(ctx, ondeBola(t), 5, t * 12, linhasDaBola.costura)
    },
}
