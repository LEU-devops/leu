import { atuar, bola, chao, chapa, cores, entre, foco, impacto, levar, limitar, linhasDaBola, mais, naQuadra, passagem, poeira, rastro, riscoNoChao, sombraNoChao, traco, trajeto, urso, valor, velocidade, type Cena, type Corpo, type Ponto } from './motor'

const BATE = 1.4

/** From here on the bat is let go. */
const LARGA = 2.22
/** The bat comes back over the head by the front: here it is up, clear of the body, and goes from behind it to before it. */
const PASSA = 1.98

/**
 * The stance of who waits for the ball: knees bent, weight on the back foot, the two hands together beside the back shoulder and
 * the bat up. Then the front foot steps, the hands come through and the bat goes round the body.
 */
const corpo = atuar([
    { em: 0, q: [-24, -39], t: 9, c: 5, g: 1, h: 2, m: [-40, -77], l: [-46, -5], p: [0, -5], cm: -0.9, jl: 0.8, jp: -0.9 },
    { em: 0.24, q: [-25, -38], t: 9, m: [-41, -79] },
    { em: 0.46, q: [-24, -39], t: 9, m: [-40, -76] },
    { em: 0.74, q: [-30, -39], t: 5, c: 4, h: 4, m: [-46, -78], l: [-46, -5], p: [-12, -16], jl: 0.6 },
    { em: 1.02, q: [-27, -38], t: 4, c: 2, h: 4, b: 0.5, m: [-48, -77], p: [6, -9] },
    { em: 1.2, q: [-20, -37], t: 3, c: -1, g: 0.8, h: 4, b: 0.8, m: [-43, -72], l: [-46, -5], p: [14, -5], cm: -0.9, jl: 0, jp: -0.9 },
    { em: 1.31, g: 0.3, jl: -1, jp: -1, q: [-16, -38], t: 2, c: 0, h: 8, b: 1, m: [-10, -62], l: [-42, -7], p: [10, -5], cm: 0.7 },
    { em: BATE, g: 0, q: [-12, -39], t: -6, c: 2, h: 10, b: 1, m: [18, -66], l: [-36, -9], p: [10, -5], cm: 1 },
    { em: 1.5, q: [-11, -40], t: -10, c: -2, h: 2, b: 1, m: [22, -82], l: [-34, -10] },
    { em: 1.66, q: [-11, -41], t: -12, c: -6, h: -14, b: 1, m: [20, -80], n: [14, -100], cm: 1 },
    { em: 1.8, q: [-12, -42], t: -10, c: -6, h: -20, b: 0.6, m: [18, -79], n: [10, -100], l: [-34, -8] },
    { em: PASSA, q: [-12, -43], t: -8, c: -5, h: -28, b: 0.5, m: [25, -68], n: [16, -90], cm: 1, cn: 0.8 },
    { em: LARGA, q: [-12, -44], t: -8, c: -4, h: -32, b: 0.5, m: [-40, -66], n: [18, -92], l: [-30, -5], p: [10, -5], cm: 0.4, cn: 0.8 },
    { em: 2.42, q: [-12, -45], t: -8, c: -6, h: -34, b: 1, m: [-48, -60], n: [24, -104], cm: -0.6, cn: 0.7 },
    { em: 3.2, f: 1, q: [-12, -44], t: -10, c: -8, h: -36, b: 1, m: [-49, -58], n: [24, -107] },
])
/** Where the bat points to: round the body, in degrees (180 is back, 90 to whoever looks, 0 ahead, -90 away), and up. */
const volta = valor([[0, 176], [0.24, 186], [0.46, 172], [0.74, 200], [1.2, 206], [1.31, 118], [BATE, 4], [1.5, -78], [1.66, -150], [1.8, -160], [PASSA, 0], [2.08, 90], [LARGA, 180]])
const ergue = valor([[0, 62], [0.24, 70], [0.46, 60], [0.74, 58], [1.02, 52], [1.2, 40], [1.31, -8], [BATE, -3], [1.5, 14], [1.66, 34], [1.8, 40], [PASSA, 82], [2.08, 34], [LARGA, 62]])
/** The bat on the screen: one unit of it, that gets shorter when it points to whoever looks. */
export const rumo = (t: number): Ponto => {
    const [v, e] = [(volta(t) * Math.PI) / 180, (ergue(t) * Math.PI) / 180]
    return naQuadra(Math.cos(v) * Math.cos(e), -Math.sin(e), Math.sin(v) * Math.cos(e))
}
/** The other hand is on the bat too, above the first one, until it is let go. */
export const heroi = (t: number): Corpo => {
    const u = corpo(t)
    const [x, y] = rumo(t)
    const noTaco: Ponto = [u.maoP[0] + x * 9, u.maoP[1] + y * 9]
    return levar(u, 'L', entre(noTaco, u.maoL, passagem(t, 1.82, 1.98)), t < 1.25 ? -1 : 1)
}

export function taco(ctx: CanvasRenderingContext2D, [x, y]: Ponto, [rx, ry]: Ponto) {
    const comprido = Math.hypot(rx, ry)
    const giro = Math.atan2(ry, rx)
    ctx.save()
    ctx.translate(x, y)
    ctx.rotate(giro)
    const [a, b, c, fim] = [-9, 12, 32, 51].map((v) => v * comprido)
    const d = new Path2D(`M${a} -3.4Q${a - 2} 0 ${a} 3.4L${a + 2.4 * comprido} 2.2L${b} 2.2Q${c} 3 ${(c + fim) / 2} 6H${fim}A6 6 0 0 0 ${fim} -6H${(c + fim) / 2}Q${c} -3 ${b} -2.2L${a + 2.4 * comprido} -2.2Z`)
    traco(ctx, d, 4, cores.preto)
    ctx.fillStyle = cores.preto
    ctx.fill(d)
    ctx.clip(d)
    // The light comes from above, wherever the bat turns to.
    ctx.translate(-2.6 * Math.sin(giro), -2.6 * Math.cos(giro))
    ctx.fillStyle = cores.branco
    ctx.fill(d)
    ctx.restore()
}
const ponta = (t: number, onde = 46): Ponto => { const [x, y] = rumo(t); return mais(corpo(t).maoP, [x * onde, y * onde]) }

/** The thick part of the bat meets the ball. */
const encontro: Ponto = mais(ponta(BATE, 44), [3, 0])
const vem = trajeto([[0, 300, -90], [0.5, 170, -86], [0.8, 124, -82], [1.2, 92, -76], [BATE, encontro[0], encontro[1]]])
const vai = trajeto([[BATE, encontro[0], encontro[1]], [1.6, 116, -176], [1.9, 166, -300], [2.3, 196, -396]])
const ondeBola = (t: number) => (t < BATE ? vem(t) : vai(t))
/** The bat, let go at the end, turns in the air and falls. */
const [soltaX, soltaY] = corpo(LARGA).maoP
const largado = (t: number): Ponto => { const k = t - LARGA; return [soltaX - 95 * k, Math.min(-5, soltaY - 150 * k + 420 * k * k)] }
/** When it gets to the floor, and the turn that leaves it flat there. */
const CAIU = (150 + Math.sqrt(150 ** 2 - 4 * 420 * (soltaY + 5))) / 840
const GIRA = (Math.PI * 2 + Math.atan2(rumo(LARGA)[1], rumo(LARGA)[0])) / CAIU
const rodando = (t: number): Ponto => { const [x, y] = rumo(LARGA); const a = Math.atan2(y, x) - (t - LARGA) * GIRA; return [Math.cos(a), Math.sin(a)] }

const camera = trajeto([[0, 0, -72], [1.2, 8, -76], [BATE, 16, -78], [1.72, 34, -102], [2.4, 4, -76], [3.2, 4, -74]])
const perto = valor([[0, 0.92], [1.3, 1], [1.6, 0.84], [2.4, 0.86], [3.2, 0.9]])

export const beisebol: Cena = {
    dura: 3.2,
    capa: BATE + 0.012,
    camera: (t) => ({ em: camera(t), perto: perto(t) }),
    tremores: [[BATE, 9]],
    desenhar(ctx, t) {
        const u = heroi(t)
        foco(ctx, [10, -72], t, passagem(t, 0.7, 0.95) * (1 - passagem(t, BATE, BATE + 0.1)), 88)
        velocidade(ctx, [60, -110], t, -60, 0.8 * passagem(t, BATE, BATE + 0.03) * (1 - passagem(t, 1.6, 2)))
        // The star it becomes, far away.
        const longe = t - 2.2
        if (longe > 0) {
            const k = limitar(longe / 0.18) * (1 - 0.35 * passagem(longe, 0.18, 0.5))
            ctx.save()
            ctx.translate(64, -128)
            ctx.rotate(longe * 0.8)
            ctx.scale(k, k)
            ctx.fillStyle = cores.branco
            ctx.fill(new Path2D('M0 -20L3 -3L20 0L3 3L0 20L-3 3L-20 0L-3 -3Z'))
            ctx.restore()
        }
        chao(ctx)
        poeira(ctx, largado(LARGA + CAIU), t - LARGA - CAIU, 7)
        traco(ctx, `${riscoNoChao(-70)}${riscoNoChao(24)}`, 1.6, 'rgb(255 255 255 / 0.3)')
        chapa(ctx, 'M42 1L56 -1L66 3L60 8L46 8Z', cores.branco)
        sombraNoChao(ctx, u.quadril[0], 0, 28)
        poeira(ctx, [8, 0], t - 1.2, 10, 1)
        poeira(ctx, [-40, 0], t - 1.36, 11, -1, 4)
        impacto(ctx, encontro, t - BATE, 50, 5)
        if (t > 1.22 && t < 1.74) rastro(ctx, (s) => ponta(s), t, 0.12, 13, cores.branco, 0.75)
        const solta = t > LARGA
        const longeDele = t > BATE + 0.05 && t < PASSA
        const comTaco = () => { if (!solta) taco(ctx, u.maoP, rumo(t)) }
        urso(ctx, u, { naMaoDeLonge: longeDele ? comTaco : undefined, naMao: longeDele ? undefined : comTaco })
        if (solta) taco(ctx, largado(Math.min(t, LARGA + CAIU)), rodando(Math.min(t, LARGA + CAIU)))
        rastro(ctx, ondeBola, t, t < BATE ? 0.12 : 0.16, 7, cores.branco, t < BATE ? 0.5 : 0.9)
        if (t < 2.2) bola(ctx, ondeBola(t), 5.6, t * 16, linhasDaBola.costura)
    },
}
