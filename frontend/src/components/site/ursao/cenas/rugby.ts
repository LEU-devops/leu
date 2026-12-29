import { atuar, cores, entre, estilhacos, foco, grama, gramado, gramaNaFrente, impacto, linhaDeBase, passagem, poeira, rastro, sombraNoChao, tintaRival, traco, trajeto, urso, valor, velocidade, type Cena, type Corpo, type Ponto } from './motor'

/** The palm on the tackler, the last step before the dive, the tackler on his back and the ball on the grass. */
const MAO = 0.62
const SALTA = 1.2
const CAI = 1.32
const TRY = 2.16

/**
 * The hand-off and the try. The tackler is about to catch him; the ball is in the arm away from the tackler and the other one,
 * straight and with the palm open, keeps him at a distance and pushes him over. Then the dive for the line, with both hands on
 * the ball. The hand-off is allowed; jumping over a tackler, as over a hurdle, is not (World Rugby, law 9).
 */
const heroi = atuar([
    { em: 0, q: [-184, -44], t: 18, h: -4, b: 0.2, m: [-208, -58], n: [-153, -57], p: [-206, -20], l: [-168, -6], cm: 1, cn: 1 },
    { em: 0.2, q: [-164, -47], t: 20, m: [-144, -64], n: [-133, -59], p: [-164, -22], l: [-180, -12] },
    { em: 0.4, q: [-144, -43], t: 22, g: -0.3, h: -6, b: 0.4, m: [-160, -62], n: [-113, -55], p: [-124, -6], l: [-168, -26], cm: 0.6 },
    { em: MAO, q: [-124, -46], t: 20, g: -1, h: -8, b: 0.8, m: [-162, -73], n: [-93, -58], p: [-142, -12], l: [-116, -22], cm: 0.1 },
    { em: 0.8, q: [-114, -47], t: 22, g: -1, h: -12, b: 1, m: [-153, -73], n: [-83, -60], p: [-140, -20], l: [-98, -12] },
    { em: 0.96, q: [-103, -44], t: 27, g: -0.8, h: -12, b: 1, m: [-140, -66], n: [-71, -58], p: [-126, -24], l: [-84, -5], cm: 0.4 },
    { em: 1.08, q: [-89, -46], t: 32, g: 0, h: -12, b: 0.7, m: [-72, -62], n: [-54, -62], p: [-84, -22], l: [-90, -7], cm: 0.8 },
    { em: SALTA, q: [-72, -43], t: 42, h: -14, b: 0.7, m: [-31, -64], n: [-28, -68], p: [-96, -26], l: [-70, -6], cm: 1 },
    { em: 1.34, q: [-58, -60], t: 56, c: -4, h: -10, b: 0.9, m: [-3, -86], n: [-1, -89], p: [-95, -56], l: [-89, -43], cm: 0.7, cn: 0.7 },
    { em: 1.5, q: [-40, -74], t: 68, c: -6, h: -8, b: 1, m: [25, -100], n: [27, -103], p: [-79, -70], l: [-74, -57], cm: 0.6, cn: 0.6 },
    { em: 1.74, q: [-14, -76], t: 79, c: -8, h: -2, b: 1, m: [54, -84], n: [57, -87], p: [-54, -81], l: [-51, -67], cm: 0.5, cn: 0.5 },
    { em: 1.96, q: [6, -56], t: 88, c: -2, h: 2, b: 1, m: [74, -46], n: [77, -48], p: [-34, -71], l: [-31, -56], cm: 0, cn: 0 },
    { em: TRY, q: [22, -30], t: 86, c: 4, h: 6, b: 1, m: [89, -15], n: [92, -16], p: [-17, -52], l: [-13, -38], cm: -0.5, cn: -0.5 },
    { em: 2.32, q: [30, -16], t: 82, c: -6, h: -4, b: 0.6, m: [97, -15], n: [100, -16], p: [-7, -38], l: [-10, -24] },
    { em: 2.62, q: [36, -15], t: 72, c: -16, h: -14, b: 0.4, m: [97, -15], n: [100, -16], p: [-5, -14], l: [-6, -8], jl: 0.6 },
    { em: 2.9, q: [46, -28], t: 34, c: 2, h: -6, b: 0.4, m: [92, -32], n: [92, -38], p: [18, -6], l: [64, -5], jp: 1, jl: -1, cm: 1, cn: 1 },
    { em: 3.18, f: 1, q: [46, -31], t: -4, c: -8, h: -22, b: 1, m: [70, -106], n: [10, -80], p: [24, -6], l: [68, -5], cm: 0.4, cn: -1 },
    { em: 3.66, f: 1, q: [46, -31], t: -6, c: -8, h: -26, m: [70, -109], n: [8, -84] },
])

/** Faster than him, and almost there; the palm stops the chest, the legs go on, and he falls on his back. */
const rival = atuar([
    { em: 0, q: [-296, -43], t: 24, h: 0, b: 0.2, m: [-270, -60], n: [-318, -56], p: [-282, -6], l: [-320, -20], cn: -1 },
    { em: 0.2, q: [-268, -45], t: 26, h: -2, b: 0.4, m: [-246, -56], n: [-240, -64], p: [-290, -16], l: [-256, -8], cn: 1 },
    { em: 0.4, q: [-239, -43], t: 28, h: -6, b: 0.8, m: [-198, -50], n: [-200, -46], p: [-245, -20], l: [-225, -6], cm: 0.8, cn: 0.8 },
    { em: MAO, q: [-193, -45], t: 14, c: -2, h: -34, b: 1, m: [-175, -46], n: [-178, -41], p: [-184, -6], l: [-214, -18], cm: 1, cn: 1 },
    { em: 0.8, q: [-183, -45], t: 4, c: -8, h: -48, m: [-168, -48], n: [-171, -42], p: [-178, -7], l: [-186, -16] },
    { em: 0.88, q: [-184, -43], t: -7, h: -52, m: [-181, -84], n: [-178, -72], p: [-170, -8], l: [-176, -18] },
    { em: 0.96, q: [-184, -40], t: -20, c: -8, h: -56, m: [-180, -103], n: [-168, -94], p: [-162, -12], l: [-166, -22], cm: 0.6, cn: 0.6 },
    { em: 1.14, q: [-172, -28], t: -54, c: -4, h: -70, m: [-198, -86], n: [-178, -80], p: [-132, -38], l: [-136, -26] },
    { em: CAI, q: [-166, -15], t: -86, c: 2, h: -86, b: 0.8, m: [-232, -14], n: [-176, -46], p: [-126, -32], l: [-128, -18], cm: 0, cn: 0.5 },
    { em: 1.56, f: 1, q: [-164, -15], t: -88, c: 0, h: -84, b: 0.3, m: [-234, -8], n: [-166, -20], p: [-121, -9], l: [-122, -7] },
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
/** In the far arm in the run, in both hands in the dive, on the grass after the try and up in the air in the end. */
function ondeBola(t: number, u: Corpo): { em: Ponto; giro: number } {
    const debaixoDoBraco: Ponto = [u.maoL[0] + 2, u.maoL[1] - 9]
    const nasMaos: Ponto = [u.maoP[0] + 13, u.maoP[1] + 4]
    if (t < TRY) {
        const k = passagem(t, 1.06, 1.36)
        return { em: entre(debaixoDoBraco, nasMaos, k), giro: -0.95 + 0.75 * k + 0.55 * passagem(t, 1.6, TRY) }
    }
    if (t < 2.62) return { em: noChao, giro: 0.35 * (1 - passagem(t, TRY, 2.36)) }
    const k = passagem(t, 2.62, 2.86)
    return { em: entre(noChao, [u.maoP[0] + 5, u.maoP[1] - 10], k), giro: -0.5 * k }
}

const camera = trajeto([[0, -224, -70], [MAO, -160, -74], [0.96, -132, -76], [1.3, -62, -80], [1.6, -14, -82], [1.92, 24, -78], [TRY + 0.1, 48, -74], [2.76, 50, -76], [3.18, 48, -84], [3.66, 48, -84]])
const perto = valor([[0, 0.8], [0.4, 0.82], [MAO + 0.06, 0.98], [0.92, 0.98], [1.3, 0.78], [1.7, 0.78], [TRY + 0.1, 0.82], [2.76, 0.8], [3.66, 0.78]])
/** The grass goes from one end of the run to the other. */
const RELVA = -110

export const rugby: Cena = {
    dura: 3.66,
    capa: 0.82,
    largo: 236,
    gramado: true,
    camera: (t) => ({ em: camera(t), perto: perto(t) }),
    tremores: [[MAO, 7], [SALTA, 2], [CAI, 3], [TRY, 7]],
    desenhar(ctx, t) {
        const u = heroi(t)
        const r = rival(t)
        const b = ondeBola(t, u)
        foco(ctx, [-158, -72], t, passagem(t, MAO - 0.04, MAO + 0.04) * (1 - passagem(t, 0.86, 1)), 92)
        foco(ctx, [-6, -76], t, passagem(t, 1.36, 1.52) * (1 - passagem(t, 1.86, 2)), 92)
        velocidade(ctx, u.quadril, t, 0, 0.7 * (1 - passagem(t, 0.5, MAO)) + 0.6 * passagem(t, 0.92, 1.04) * (1 - passagem(t, 1.26, 1.44)) + 0.6 * passagem(t, 1.88, 1.98) * (1 - passagem(t, TRY, TRY + 0.2)))
        ctx.translate(RELVA, 0)
        gramado(ctx, traves.largo, 1)
        ctx.translate(-RELVA, 0)
        traco(ctx, linhaDeBase(traves.x + 4, traves.largo), 2, 'rgb(255 255 255 / 0.85)')
        haga(ctx)
        sombraNoChao(ctx, r.quadril[0] - 10 * passagem(t, 0.9, CAI), -r.quadril[1] - 15, 30)
        poeira(ctx, [-280, 0], t - 0.08, 7, -1, 4)
        poeira(ctx, [-220, 0], t - 0.46, 8, -1, 5)
        poeira(ctx, [-178, 0], t - 0.8, 8, 1, 6)
        urso(ctx, r, { tinta: tintaRival })
        poeira(ctx, [-182, 0], t - CAI, 15)
        estilhacos(ctx, [-180, -2], t - CAI, { n: 16, forca: 110, abertura: 150, tamanho: 2.4, forma: 'caco', cor: grama.clara, semente: 8 })
        sombraNoChao(ctx, u.quadril[0] + 14 * passagem(t, SALTA, 1.5) * (1 - passagem(t, 2.66, 2.96)), -u.quadril[1] - 30, 30)
        poeira(ctx, [-170, 0], t - 0.14, 7, -1, 2)
        poeira(ctx, [-124, 0], t - 0.42, 8, -1, 3)
        poeira(ctx, [-84, 0], t - 0.98, 9, -1, 7)
        poeira(ctx, [-72, 0], t - SALTA, 11, -1)
        estilhacos(ctx, [-72, -2], t - SALTA, { n: 12, forca: 90, angulo: 215, tamanho: 2.2, abertura: 70, forma: 'caco', cor: grama.clara, semente: 5 })
        if (t > 1.6 && t < TRY + 0.1) rastro(ctx, (s) => ondeBola(Math.min(s, TRY - 0.001), heroi(Math.min(s, TRY - 0.001))).em, t, 0.16, 9)
        impacto(ctx, [noChao[0] + 2, -3], t - TRY, 46, 4)
        poeira(ctx, [52, 0], t - TRY - 0.06, 15)
        estilhacos(ctx, [noChao[0], -2], t - TRY, { n: 26, forca: 150, tamanho: 2.8, abertura: 130, forma: 'caco', cor: grama.clara })
        impacto(ctx, [-170, -74], t - MAO, 40, 7)
        const bola = () => oval(ctx, b.em, b.giro)
        urso(ctx, u, t < SALTA ? { naMaoDeLonge: bola } : { naMao: bola })
        gramaNaFrente(ctx, -300, 300)
    },
}
