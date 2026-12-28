import { atuar, bola, chao, chapa, cores, estilhacos, foco, impacto, linhaDeBase, linhasDaBola, passagem, poeira, rastro, rede, sombraNoChao, traco, trajeto, urso, valor, velocidade, voo, type Cena, type Ponto } from './motor'

const CORTA = 1.4
const CHEGA = CORTA + 0.15
/** 2.43 m high and 1 m tall; the spike goes over it. */
const REDE = 34
const LARGO = 114
const piso: Ponto = [98, -9]

/** Three steps, both arms up, the back like a bow, and the hand comes down on the ball. */
const heroi = atuar([
    { em: 0, q: [-92, -42], t: 18, h: -14, m: [-110, -62], n: [-66, -70], p: [-72, -12], l: [-110, -16], cm: -1 },
    { em: 0.09, q: [-82, -42], t: 22, h: -18, m: [-104, -58], n: [-74, -52], p: [-66, -5], l: [-94, -20], cm: -1, cn: -1 },
    { em: 0.26, q: [-60, -36], t: 32, h: -28, m: [-88, -52], n: [-82, -54], p: [-66, -5], l: [-46, -10], cn: -1 },
    { em: 0.31, q: [-53, -35], t: 34, p: [-57, -13], l: [-36, -7] },
    { em: 0.36, q: [-46, -33], t: 36, c: 4, h: -34, m: [-68, -58], n: [-62, -60], p: [-50, -5], l: [-36, -5], cm: -1, cn: -1 },
    { em: 0.44, q: [-40, -36], t: 24, h: -36, m: [-36, -44], n: [-30, -46], p: [-50, -5], l: [-36, -5], cm: -1, cn: -1 },
    { em: 0.56, q: [-34, -60], t: 2, h: -40, m: [-14, -112], n: [-6, -118], p: [-44, -20], l: [-32, -18], cm: -1, cn: -1 },
    { em: 0.8, q: [-24, -90], t: -10, c: -8, h: -30, b: 0.6, m: [-56, -134], n: [8, -146], p: [-52, -62], l: [-42, -56], cm: -0.9, cn: -0.6 },
    { em: 1.26, q: [-16, -98], t: -12, c: -12, h: -32, b: 1, m: [-54, -144], n: [14, -154], p: [-48, -72], l: [-36, -66], cm: -0.9 },
    { em: CORTA, q: [-10, -98], t: 6, c: 4, h: -14, b: 1, m: [12, -170], n: [22, -112], p: [-20, -56], l: [-10, -58], cm: -0.4, cn: 1 },
    { em: 1.52, q: [-7, -88], t: 28, c: 14, h: 14, b: 1, m: [28, -104], n: [-8, -84], p: [4, -48], l: [-2, -46], cm: -0.4 },
    { em: 1.8, q: [-6, -52], t: 18, h: 8, m: [12, -56], n: [-22, -62], p: [-10, -10], l: [4, -9], cm: 0.6 },
    { em: 1.94, q: [-6, -33], t: 26, c: 8, h: 0, m: [18, -36], n: [-34, -48], p: [-14, -5], l: [8, -5], cm: 1, cn: -1 },
    { em: 2.4, q: [-8, -45], t: -6, c: -8, h: -24, b: 1, m: [14, -70], n: [-38, -96], p: [-14, -5], l: [8, -5] },
    { em: 3, f: 1, q: [-8, -44], t: -8, h: -28, b: 1, m: [16, -76], n: [-41, -102] },
])

/** The palm meets the ball, that is a radius ahead of it. */
const palma = heroi(CORTA).maoP
const encontro: Ponto = [palma[0] + 9, palma[1] - 8]
const sobe = trajeto([[0, -40, -120], [0.45, -18, -180], [0.85, 6, -186], [CORTA, encontro[0], encontro[1]]])
const desce = voo(encontro, piso, CORTA, CHEGA, 0)
const salta = voo(piso, [168, -190], CHEGA, CHEGA + 0.5, 0)
const ondeBola = (t: number) => (t < CORTA ? sobe(t) : t < CHEGA ? desce(t) : salta(t))

const camera = trajeto([[0, 27, -90], [0.5, 27, -94], [0.9, 27, -108], [1.36, 27, -108], [1.7, 27, -92], [3, 27, -86]])
const perto = valor([[0, 0.76], [0.6, 0.76], [1.3, 0.8], [1.56, 0.76], [3, 0.8]])

export const volei: Cena = {
    dura: 3,
    capa: 1.24,
    largo: 264,
    camera: (t) => ({ em: camera(t), perto: perto(t) }),
    tremores: [[CORTA, 4], [CHEGA, 9]],
    desenhar(ctx, t) {
        const u = heroi(t)
        const caiu = t - CHEGA
        foco(ctx, [-4, -132], t, passagem(t, 0.8, 1) * (1 - passagem(t, CORTA, CORTA + 0.1)))
        velocidade(ctx, [40, -100], t, 65, 0.8 * passagem(t, CORTA, CORTA + 0.03) * (1 - passagem(t, CHEGA, CHEGA + 0.25)))
        chao(ctx)
        traco(ctx, `${linhaDeBase(REDE, LARGO)}`, 1.4, 'rgb(255 255 255 / 0.3)')
        // The hole the ball opens in the court.
        if (caiu > 0) {
            const k = Math.min(1, caiu / 0.08)
            ctx.save()
            ctx.translate(piso[0] - 72 * 0.8, piso[1])
            ctx.scale(0.8, 0.36)
            traco(ctx, 'M72 2L50 9L38 6M72 2L60 20L46 30M72 2L80 22L74 40M72 2L98 12L114 9M72 2L92 -6L102 -9', 2.6 * k, cores.preto)
            chapa(ctx, 'M54 0L62 6L72 4L82 7L90 0L80 -4L70 -2L62 -4Z', cores.preto)
            ctx.restore()
        }
        // What is on the other side goes before the net.
        impacto(ctx, piso, caiu, 44, 5)
        if (t > CORTA + 0.03) {
            if (caiu < 0.14) rastro(ctx, ondeBola, t, Math.min(0.13, t - CORTA), 10)
            bola(ctx, ondeBola(t), 8, t * 10, linhasDaBola.volei)
        }
        poeira(ctx, [piso[0], -4], caiu, 15, 0, 8)
        estilhacos(ctx, [piso[0], -6], caiu, { n: 24, forca: 260, abertura: 140, tamanho: 4, forma: 'caco' })
        rede(ctx, REDE, { topo: 134, base: 80, largo: LARGO, treme: t > CORTA ? Math.sin((t - CORTA) * 26) * 4 * Math.exp(-(t - CORTA) * 3) : 0 })
        sombraNoChao(ctx, u.quadril[0], -u.quadril[1] - 45)
        poeira(ctx, [-44, 0], t - 0.46, 10)
        poeira(ctx, [-2, 0], t - 1.93, 11)
        if (t < CORTA) rastro(ctx, ondeBola, t, 0.1, 6, cores.branco, 0.35)
        if (t > CORTA - 0.09 && t < CORTA + 0.2) rastro(ctx, (s) => heroi(s).maoP, t, 0.13, 10)
        impacto(ctx, encontro, t - CORTA, 36, 4)
        urso(ctx, u, { bracoAtras: t > 0.47 && t < CORTA - 0.05 })
        if (t <= CORTA + 0.03) bola(ctx, ondeBola(t), 8, t * 10, linhasDaBola.volei)
    },
}
