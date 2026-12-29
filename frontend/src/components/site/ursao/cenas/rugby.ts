import { atuar, cores, entre, estilhacos, foco, grama, gramado, gramaNaFrente, impacto, linhaDeBase, passagem, poeira, rastro, sombraNoChao, tintaRival, traco, trajeto, urso, valor, velocidade, type Cena, type Corpo, type Ponto } from './motor'

const SALTA = 0.8
const TRY = 1.6

/** The try: runs with the ball under the arm, gets away from the tackle, dives over the line and puts the ball on the grass with both hands. */
const heroi = atuar([
    { em: 0, q: [-122, -44], t: 18, h: -4, b: 0.2, m: [-92, -56], n: [-146, -58], p: [-144, -20], l: [-106, -6], cm: 1, cn: 1 },
    { em: 0.2, q: [-102, -47], t: 20, m: [-72, -58], n: [-82, -64], p: [-102, -22], l: [-118, -12] },
    { em: 0.4, q: [-82, -43], t: 22, m: [-51, -55], n: [-108, -58], p: [-62, -6], l: [-106, -26] },
    { em: 0.58, q: [-63, -46], t: 24, h: -6, b: 0.5, m: [-31, -58], n: [-44, -70], p: [-81, -12], l: [-57, -22] },
    { em: SALTA, q: [-40, -43], t: 40, h: -14, b: 0.7, m: [0, -62], n: [2, -66], p: [-64, -26], l: [-38, -6] },
    { em: 1.04, q: [-20, -64], t: 60, c: -6, h: -8, b: 1, m: [42, -94], n: [44, -97], p: [-56, -50], l: [-48, -40], cm: 0.6, cn: 0.6 },
    { em: 1.34, q: [2, -66], t: 76, c: -8, h: 0, b: 1, m: [70, -70], n: [73, -73], p: [-38, -70], l: [-34, -56], cm: 0.5, cn: 0.5 },
    { em: TRY, q: [22, -30], t: 86, c: 4, h: 6, b: 1, m: [89, -15], n: [92, -16], p: [-18, -50], l: [-14, -34], cm: -0.5, cn: -0.5 },
    { em: 1.76, q: [30, -16], t: 82, c: -6, h: -4, b: 0.6, m: [97, -15], n: [100, -16], p: [-8, -30], l: [-6, -14], jp: 1, jl: 1 },
    { em: 2.06, q: [36, -15], t: 72, c: -16, h: -14, b: 0.4, m: [97, -15], n: [100, -16], p: [-4, -12], l: [-4, -8], jp: 0.6, jl: 0.6 },
    { em: 2.34, q: [46, -28], t: 34, c: 2, h: -6, b: 0.4, m: [92, -32], n: [92, -38], p: [18, -6], l: [64, -5], jp: 1, jl: -1, cm: 1, cn: 1 },
    { em: 2.62, f: 1, q: [46, -31], t: -4, c: -8, h: -22, b: 1, m: [70, -106], n: [10, -80], p: [24, -6], l: [68, -5], cm: 0.4, cn: -1 },
    { em: 3.1, f: 1, q: [46, -31], t: -6, c: -8, h: -26, m: [70, -109], n: [8, -84] },
])

/** Comes from behind and dives at the legs, but the hands close on nothing. */
const rival = atuar([
    { em: 0, q: [-188, -43], t: 22, h: 0, m: [-162, -62], n: [-168, -58], p: [-174, -6], l: [-212, -20] },
    { em: 0.24, q: [-158, -42], t: 34, h: -8, b: 0.4, m: [-128, -58], n: [-134, -52], p: [-180, -14], l: [-146, -6] },
    { em: 0.5, q: [-132, -34], t: 66, c: -6, h: -14, b: 0.8, m: [-86, -44], n: [-90, -36], p: [-172, -30], l: [-160, -14], cm: 0.4, cn: 0.4 },
    { em: 0.78, q: [-108, -20], t: 84, c: -4, h: -8, b: 1, m: [-56, -22], n: [-60, -14], p: [-148, -22], l: [-144, -10], jp: 1, jl: 1 },
    { em: 1.02, f: 0.6, q: [-98, -15], t: 88, c: -4, h: 4, b: 0.4, m: [-48, -8], n: [-52, -8], p: [-138, -10], l: [-136, -7], jp: 0.6, jl: 0.6 },
    { em: 1.7, q: [-96, -15], t: 80, c: -10, h: -8, b: 0.6, m: [-56, -7], n: [-58, -8] },
    { em: 3.1, f: 1, q: [-96, -15], t: 82, c: -8, h: 14, b: 0, m: [-60, -7], n: [-62, -8] },
])

/** The oval ball, seen from the side: a shade, the two seams and the laces. */
function oval(ctx: CanvasRenderingContext2D, [x, y]: Ponto, giro: number) {
    const corpo = new Path2D('M-13 0C-9 -7.6 -4 -8.6 0 -8.6S9 -7.6 13 0C9 7.6 4 8.6 0 8.6S-9 7.6 -13 0Z')
    ctx.save()
    ctx.translate(x, y)
    ctx.rotate(giro)
    traco(ctx, corpo, 4.8, cores.preto)
    ctx.fillStyle = cores.preto
    ctx.fill(corpo)
    ctx.clip(corpo)
    // The light comes from the same side whatever way the ball is turned.
    ctx.translate(-2 * Math.cos(giro) - 2.4 * Math.sin(giro), 2 * Math.sin(giro) - 2.4 * Math.cos(giro))
    ctx.fillStyle = cores.branco
    ctx.fill(corpo)
    traco(ctx, 'M-14 1.6Q0 5 14 1.6M-14 -2Q0 -5.6 14 -2', 1.3, cores.preto)
    traco(ctx, 'M-3.4 -2.4V0.8M0 -2.8V0.6M3.4 -2.4V0.8', 1.1, cores.preto)
    ctx.restore()
}

/** The far post of the H, and how it is seen: 3 m to the bar, and the posts go on above the card. */
const traves = { x: 44, largo: 96, barra: 165, alto: 330 }
function haga(ctx: CanvasRenderingContext2D) {
    const em = (k: number, alto: number): Ponto => [traves.x + traves.largo * k, -alto + (k - 0.5) * 14 * (1 - alto / 134)]
    const d = `M${em(0, 0)}L${em(0, traves.alto)}M${em(1, 0)}L${em(1, traves.alto)}M${em(0, traves.barra)}L${em(1, traves.barra)}`
    traco(ctx, d, 8.4, cores.preto)
    traco(ctx, d, 5)
}

const noChao: Ponto = [104, -8]
/** Under the arm in the run, in both hands in the dive, on the grass after the try and up in the air in the end. */
function ondeBola(t: number, u: Corpo): { em: Ponto; giro: number } {
    const debaixoDoBraco: Ponto = [u.maoP[0] + 1, u.maoP[1] - 9]
    const nasMaos: Ponto = [u.maoP[0] + 13, u.maoP[1] + 4]
    if (t < TRY) {
        const k = passagem(t, 0.62, 0.98)
        return { em: entre(debaixoDoBraco, nasMaos, k), giro: -0.95 + 0.75 * k + 0.55 * passagem(t, 1.1, TRY) }
    }
    if (t < 2.06) return { em: noChao, giro: 0.35 * (1 - passagem(t, TRY, 1.8)) }
    const k = passagem(t, 2.06, 2.3)
    return { em: entre(noChao, [u.maoP[0] + 5, u.maoP[1] - 10], k), giro: -0.5 * k }
}

const camera = trajeto([[0, -92, -72], [0.5, -60, -74], [1.04, 6, -88], [1.34, 26, -86], [TRY + 0.1, 48, -74], [2.2, 50, -76], [2.62, 48, -84], [3.1, 48, -84]])
const perto = valor([[0, 0.8], [0.7, 0.78], [1.3, 0.74], [TRY + 0.1, 0.8], [2.2, 0.8], [3.1, 0.78]])

export const rugby: Cena = {
    dura: 3.1,
    capa: 1.3,
    largo: 236,
    gramado: true,
    camera: (t) => ({ em: camera(t), perto: perto(t) }),
    tremores: [[0.8, 2], [TRY, 6]],
    desenhar(ctx, t) {
        const u = heroi(t)
        const b = ondeBola(t, u)
        foco(ctx, [34, -80], t, passagem(t, 0.92, 1.12) * (1 - passagem(t, TRY - 0.08, TRY)), 84)
        velocidade(ctx, u.quadril, t, 0, 0.6 * (1 - passagem(t, 0.6, 0.86)) + 0.5 * passagem(t, 1.36, 1.44) * (1 - passagem(t, TRY, TRY + 0.2)))
        gramado(ctx, traves.largo, 1)
        traco(ctx, linhaDeBase(traves.x + 4, traves.largo), 2, 'rgb(255 255 255 / 0.85)')
        haga(ctx)
        const r = rival(t)
        sombraNoChao(ctx, r.quadril[0] + 14, -r.quadril[1] - 15, 32)
        poeira(ctx, [-76, 0], t - 0.86, 10)
        urso(ctx, r, { tinta: tintaRival })
        sombraNoChao(ctx, u.quadril[0] + 14 * passagem(t, SALTA, 1.1) * (1 - passagem(t, 2.1, 2.4)), -u.quadril[1] - 30, 30)
        poeira(ctx, [-108, 0], t - 0.14, 7, -1, 2)
        poeira(ctx, [-62, 0], t - 0.42, 8, -1, 3)
        poeira(ctx, [-40, 0], t - SALTA, 11, -1)
        estilhacos(ctx, [-40, -2], t - SALTA, { n: 12, forca: 90, angulo: 215, tamanho: 2.2, abertura: 70, forma: 'caco', cor: grama.clara, semente: 5 })
        if (t > 1.1 && t < TRY + 0.1) rastro(ctx, (s) => ondeBola(Math.min(s, TRY - 0.001), heroi(Math.min(s, TRY - 0.001))).em, t, 0.16, 9)
        impacto(ctx, [noChao[0] + 2, -3], t - TRY, 44, 4)
        poeira(ctx, [52, 0], t - TRY - 0.06, 15)
        estilhacos(ctx, [noChao[0], -2], t - TRY, { n: 26, forca: 150, tamanho: 2.8, abertura: 130, forma: 'caco', cor: grama.clara })
        const bola = () => oval(ctx, b.em, b.giro)
        urso(ctx, u, { naMao: bola })
        gramaNaFrente(ctx, -300, 300)
    },
}
