import { atuar, chao, chapa, cores, estilhacos, foco, impacto, naQuadra, passagem, poeira, riscoNoChao, sombraNoChao, traco, trajeto, urso, valor, velocidade, type Cena, type Chave, type Ponto } from './motor'

/** The hurdle, seen a little from the side. */
export function obstaculo(ctx: CanvasRenderingContext2D) {
    const em = (y: number, z: number) => naQuadra(barreira, y, z).join(' ')
    const pes = `M${em(0, -60)}L${em(-54, -60)}M${em(0, 60)}L${em(-54, 60)}M${em(0, -60)}h-26M${em(0, 60)}h-26`
    traco(ctx, pes, 6.6, cores.preto)
    traco(ctx, pes, 3.2)
    chapa(ctx, `M${em(-61, -66)}L${em(-61, 66)}L${em(-46, 66)}L${em(-46, -66)}Z`, cores.branco, 3.4)
    for (const z of [-50, -10, 30]) chapa(ctx, `M${em(-61, z)}L${em(-61, z + 20)}L${em(-46, z + 20)}L${em(-46, z)}Z`, cores.preto)
}

/** Where the front foot lands, from where a step starts; from there to the push, that foot does not move. */
const PISA = 31.5

/**
 * One step of a sprint, from the push of a foot to the push of the other, that starts with the hips at `x`. `perto`: which leg
 * goes ahead. The foot lands ahead of the hips, stays where it landed and pushes from behind them.
 */
function passada(em: number, x: number, perto: boolean, passo = 0.21, avanca = 62): Chave[] {
    const quadros: [number, number, Ponto, Ponto, Ponto, Ponto][] = [
        // time, height of the hips, leg that goes ahead, leg that pushes, hand behind, hand ahead
        [0, -42, [x + 24, -30], [x + PISA - avanca, -11], [x - 20, -56], [x + 32, -66]],
        [0.25, -43, [x + PISA, -5], [x - 24, -34], [x - 6, -56], [x + 44, -70]],
        [0.62, -40, [x + PISA, -5], [x + 26, -22], [x + 44, -48], [x + 52, -48]],
    ]
    return quadros.map(([k, y, frente, tras, maoTras, maoFrente]) => {
        const comum = { em: em + passo * k, q: [x + avanca * k, y] as Ponto, t: 20 }
        return perto ? { ...comum, p: frente, l: tras, m: maoTras, n: maoFrente } : { ...comum, l: frente, p: tras, n: maoTras, m: maoFrente }
    })
}

const FITA = 2.165
const SALTO = 0.84
const barreira = 218
const fita = 462

export const heroi = atuar([
    ...passada(0, -20, true),
    ...passada(0.21, 42, false),
    ...passada(0.42, 104, true),
    { em: 0.63, q: [166, -44], t: 22, h: -4, l: [192, -44], p: [135.5, -11], m: [194, -70], n: [146, -58] },
    { em: SALTO, q: [196, -84], t: 34, h: -4, b: 0.5, l: [238, -92], p: [158, -62], m: [234, -96], n: [176, -78] },
    { em: 1.22, q: [232, -100], t: 40, h: -2, b: 1, l: [275, -102], p: [193, -92], m: [284, -118], n: [212, -104], jp: -0.9 },
    { em: 1.38, q: [266, -74], t: 28, h: 0, b: 0.6, l: [290, -40], p: [246, -68], m: [278, -72], n: [286, -88] },
    { em: 1.5, q: [290, -42], t: 20, l: [306, -5], p: [286, -32], m: [274, -52], n: [318, -70] },
    ...passada(1.655, 336.5, true),
    ...passada(1.865, 398.5, false),
    { em: 2.075, q: [460, -43], t: 14, h: -6, b: 0.6, p: [484, -30], l: [430, -11], m: [440, -58], n: [488, -72] },
    { em: FITA, q: [484, -44], t: -4, c: -10, h: -20, b: 1, p: [502, -5], l: [462, -30], m: [446, -78], n: [510, -98], cm: -0.6, cn: 0.7 },
    { em: 2.3, q: [506, -42], t: -8, c: -12, h: -30, b: 1, p: [502, -5], l: [512, -22], m: [468, -96], n: [532, -112] },
    { em: 2.44, q: [531, -43], l: [562, -9], p: [504, -10], m: [492, -98], n: [556, -112] },
    { em: 2.5, q: [540, -43], l: [562, -5], p: [512, -22] },
    { em: 2.64, q: [553, -44], t: -7, l: [562, -5], p: [540, -5], m: [512, -98], n: [578, -114] },
    { em: 3.2, f: 1, q: [554, -45], t: -8, c: -10, h: -38, b: 1, l: [562, -5], p: [540, -5], m: [511, -100], n: [580, -114] },
])

const camera = trajeto([[0, 4, -66], [0.42, 122, -68], [0.7, 192, -76], [SALTO, 214, -90], [1.22, 236, -102], [1.5, 300, -76], [1.86, 408, -68], [FITA, 486, -70], [2.7, 542, -72], [3.2, 546, -72]])
const perto = valor([[0, 0.9], [0.7, 0.92], [1.2, 0.94], [1.5, 0.88], [2.1, 0.92], [3.2, 0.98]])

export const atletismo: Cena = {
    dura: 3.2,
    capa: 1.14,
    camera: (t) => ({ em: camera(t), perto: perto(t) }),
    tremores: [[1.5, 4], [FITA, 5]],
    desenhar(ctx, t) {
        const u = heroi(t)
        const [cx] = camera(t)
        foco(ctx, [240, -102], t, passagem(t, 0.84, 1) * (1 - passagem(t, 1.24, 1.36)), 80)
        velocidade(ctx, [cx, -70], t, 0, 0.6 * (1 - passagem(t, 0.7, 0.9)) + 0.6 * passagem(t, 1.45, 1.6) * (1 - passagem(t, FITA, FITA + 0.3)))
        chao(ctx)
        // Lanes, and the marks that go by.
        traco(ctx, 'M-300 10H900M-300 36H900', 1.4, 'rgb(255 255 255 / 0.35)')
        let marcas = ''
        for (let x = -240; x < 900; x += 60) marcas += riscoNoChao(x)
        traco(ctx, marcas, 1, 'rgb(255 255 255 / 0.2)')
        obstaculo(ctx)
        // The finish: two posts and the tape, that goes with the chest and flies.
        const chegada = (z: number) => `M${naQuadra(fita + 26, 0, z)}L${naQuadra(fita + 26, -104, z)}`
        traco(ctx, chegada(-46), 7, cores.preto)
        traco(ctx, chegada(-46), 3.6)
        const tau = t - FITA
        const peito = u.peito[0] + 15
        if (tau < 0) {
            const inteira = `M${naQuadra(fita + 26, -74, -46)}L${naQuadra(fita + 26, -74, 46)}`
            traco(ctx, inteira, 6.4, cores.preto)
            traco(ctx, inteira, 3.6)
        }
        sombraNoChao(ctx, u.quadril[0], -u.quadril[1] - 45)
        for (const [quando, x] of [[0.05, 12], [0.26, 74], [0.47, 136], [1.71, 368], [1.92, 430]]) poeira(ctx, [x, 0], t - quando, 6, -1, x)
        poeira(ctx, [140, 0], t - 0.65, 11, -1)
        poeira(ctx, [306, 0], t - 1.5, 12)
        impacto(ctx, [fita + 36, -76], tau, 46, 3)
        urso(ctx, u)
        if (tau >= 0) {
            // The tape, on the chest, with the ends in the wind.
            const v = Math.sin(t * 24) * 7
            const y = u.peito[1] + 6
            const d = `M${peito - 60} ${y + 8 + v}Q${peito - 34} ${y - 8 - v} ${peito - 16} ${y + 4}T${peito} ${y}M${peito - 54} ${y + 24 - v}Q${peito - 34} ${y + 6 + v} ${peito - 14} ${y + 10}T${peito} ${y}`
            traco(ctx, d, 6.4, cores.preto)
            traco(ctx, d, 3.6)
        }
        traco(ctx, chegada(46), 7, cores.preto)
        traco(ctx, chegada(46), 3.6)
        estilhacos(ctx, [fita + 60, -150], tau, { n: 34, forca: 150, abertura: 300, tamanho: 3.4, dura: 1.05, peso: 130, forma: 'quadrado', semente: 4 })
    },
}
