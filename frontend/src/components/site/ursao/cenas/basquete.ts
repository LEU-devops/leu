import { atuar, bola, chao, chapa, cores, estilhacos, foco, impacto, linhasDaBola, mais, naQuadra, passagem, poeira, rastro, riscoNoChao, sombraNoChao, traco, trajeto, urso, valor, velocidade, voo, type Cena, type Ponto } from './motor'

const ENTERRA = 1.62
/** Middle of the rim. A real one is higher, 168: here a big bear gets to it with the head. */
const aro: Ponto = [66, -152]
const RAIO = 17
const TABELA = aro[0] + RAIO + 8
/** Where the far hand holds the rim. The near one, that dunked, lets go: with the two up there, the arm would hide the face. */
const pega: Ponto = [aro[0] - 14, aro[1] + 2]

const heroi = atuar([
    { em: 0, q: [-86, -42], t: 22, h: 4, m: [-62, -52], n: [-108, -58], p: [-64, -16], l: [-112, -20] },
    { em: 0.2, q: [-58, -40], t: 24, m: [-44, -46], n: [-60, -44], p: [-54, -5], l: [-76, -24] },
    { em: 0.31, q: [-43, -37], t: 28, m: [-26, -42], n: [-30, -44], p: [-54, -7], l: [-34, -20] },
    { em: 0.4, q: [-28, -35], t: 30, h: 0, m: [-14, -42], n: [-6, -46], p: [-34, -20], l: [-10, -5] },
    { em: 0.52, q: [-14, -42], t: 18, h: -20, m: [2, -62], n: [10, -70], p: [-4, -30], l: [-12, -5] },
    { em: 0.76, q: [4, -86], t: 2, c: -6, h: -24, b: 0.4, m: [-22, -136], n: [32, -130], p: [20, -66], l: [-12, -48], cm: -1, cn: 0.6 },
    { em: 1.04, q: [16, -114], t: -8, c: -14, h: -16, b: 0.9, m: [-20, -166], n: [48, -158], p: [38, -92], l: [-10, -82], cm: -1, cn: 0.6 },
    { em: 1.48, q: [24, -122], t: -8, c: -16, h: -8, b: 1, m: [-14, -175], n: [54, -164], p: [46, -98], l: [-4, -90], cm: -1 },
    { em: ENTERRA, q: [22, -110], t: 18, c: 10, h: 14, b: 1, m: [59, -166], n: [50, -142], p: [16, -68], l: [-4, -72], cm: -0.6 },
    { em: 1.76, q: [42, -92], t: 8, c: 2, h: 0, m: [72, -112], n: pega, p: [32, -50], l: [22, -54], cm: 0.4, cn: -0.6 },
    { em: 1.96, q: [50, -83], t: -12, c: -2, h: -6, m: [22, -88], n: pega, cm: 0.6, p: [68, -46], l: [60, -42] },
    { em: 2.16, q: [48, -84], t: -4, c: -2, h: -8, m: [20, -92], n: pega, p: [46, -41], l: [38, -42] },
    { em: 2.36, q: [44, -58], t: 4, h: 6, b: 0.6, m: [44, -58], n: [54, -108], p: [48, -15], l: [32, -15], cm: 0.6, cn: 0.6 },
    { em: 2.46, q: [42, -33], t: 26, c: 8, h: 10, b: 0.2, m: [64, -36], n: [38, -34], p: [50, -5], l: [30, -5], cm: 1, cn: 1 },
    { em: 2.8, f: 1, q: [40, -45], t: -8, c: -8, h: -26, b: 1, m: [68, -60], n: [6, -66], p: [50, -5], l: [30, -5], cm: 1, cn: -1 },
    { em: 3.2, f: 1, q: [40, -44], t: -8, h: -28, b: 1, m: [70, -64], n: [4, -70], p: [50, -5], l: [30, -5] },
])

const camera = trajeto([[0, 18, -119], [0.44, 18, -119], [1, 26, -134], [1.5, 28, -137], [1.7, 26, -130], [2.2, 20, -121], [2.7, 18, -118], [3.2, 18, -117]])
const perto = valor([[0, 0.65], [0.44, 0.65], [1, 0.79], [1.45, 0.81], [1.66, 0.74], [2.2, 0.68], [2.7, 0.66], [3.2, 0.67]])

const naMao = (t: number) => { const u = heroi(t); const d = passagem(t, 0.5, 0.7); return mais(u.maoP, [7 - 7 * d + 4 * passagem(t, ENTERRA - 0.12, ENTERRA), 7 - 18 * d + 23 * passagem(t, ENTERRA - 0.12, ENTERRA)]) }
const cai = voo([aro[0], aro[1]], [aro[0] + 2, -9], ENTERRA, ENTERRA + 0.42, 6)
const quica = voo([aro[0] + 2, -9], [104, -9], ENTERRA + 0.42, ENTERRA + 0.86, 34)
const rola = voo([104, -9], [230, -9], ENTERRA + 0.86, 3.2, 0)
const ondeBola = (t: number) => (t < ENTERRA ? naMao(t) : t < ENTERRA + 0.42 ? cai(t) : t < ENTERRA + 0.86 ? quica(t) : rola(t))

/** The hoop, whole: post, board, rim and net. It bends with the dunk and comes back shaking. The ball goes in between its two parts. */
function cesta(ctx: CanvasRenderingContext2D, t: number, parte: 'atras' | 'frente') {
    const tau = t - ENTERRA
    const solta = 0.58
    const peso = tau < 0 ? 0 : passagem(tau, 0, 0.06) * (1 - passagem(tau, solta, solta + 0.08))
    const giro = -peso * (0.14 + 0.05 * Math.sin(tau * 22) * Math.exp(-tau * 3)) - (tau > solta + 0.04 ? Math.sin((tau - solta) * 38) * 0.08 * Math.exp(-(tau - solta) * 6) : 0)
    const abre = tau > 0 && tau < 0.32 ? Math.sin((tau / 0.32) * Math.PI) : 0
    const naTabela = (y: number, z: number) => `${TABELA + z * 0.42} ${y}`
    /** A point of the rim or, lower (`v` up to 1), of the net, that gets narrower and opens for the ball. */
    const noAro = (a: number, v = 0): Ponto => {
        const r = RAIO * (1 - 0.42 * v + 0.3 * abre * v)
        return naQuadra(aro[0] - TABELA + Math.cos(a) * r, v * (25 + 5 * abre), Math.sin(a) * r)
    }
    if (parte === 'atras') {
        const poste = 'M124 -6V-150Q124 -166 112 -168L96 -170'
        traco(ctx, poste, 11, cores.preto)
        traco(ctx, poste, 6.6)
        chapa(ctx, 'M108 2H142L138 -9H112Z', cores.branco, 3.4)
        chapa(ctx, `M${naTabela(-204, -46)}L${naTabela(-204, 46)}L${naTabela(-146, 46)}L${naTabela(-146, -46)}Z`, cores.branco, 4)
        traco(ctx, `M${naTabela(-184, -15)}L${naTabela(-184, 15)}L${naTabela(-160, 15)}L${naTabela(-160, -15)}Z`, 2.2, cores.vermelho)
    }
    ctx.save()
    ctx.translate(TABELA, aro[1])
    ctx.rotate(giro)
    const [de, n] = [parte === 'atras' ? Math.PI : 0, 7]
    const malha = new Path2D()
    for (let i = 0; i <= n; i++) for (const lado of [-1, 1]) {
        for (let j = 0; j <= 4; j++) {
            const p = noAro(de + ((i + (lado * j) / 2) / n) * Math.PI, j / 4)
            if (j) malha.lineTo(p[0], p[1])
            else malha.moveTo(p[0], p[1])
        }
    }
    traco(ctx, malha, 1.1, parte === 'atras' ? 'rgb(255 255 255 / 0.55)' : cores.branco)
    const arco = new Path2D()
    for (let i = 0; i <= 14; i++) { const p = noAro(de + (i / 14) * Math.PI); if (i) arco.lineTo(p[0], p[1]); else arco.moveTo(p[0], p[1]) }
    if (parte === 'atras') { arco.moveTo(-8, 0); arco.lineTo(0, 0) }
    traco(ctx, arco, 6.6, cores.preto)
    traco(ctx, arco, 3.4)
    ctx.restore()
}

export const basquete: Cena = {
    dura: 3.2,
    capa: 1.3,
    largo: 250,
    camera: (t) => ({ em: camera(t), perto: perto(t) }),
    tremores: [[ENTERRA, 7], [2.44, 3]],
    desenhar(ctx, t) {
        const u = heroi(t)
        foco(ctx, [34, -138], t, passagem(t, 0.9, 1.1) * (1 - passagem(t, ENTERRA, ENTERRA + 0.1)))
        velocidade(ctx, u.quadril, t, 0, 0.55 * (1 - passagem(t, 0.45, 0.8)))
        chao(ctx)
        traco(ctx, `${riscoNoChao(-20)}${riscoNoChao(150)}M-600 34H600`, 1.2, 'rgb(255 255 255 / 0.28)')
        sombraNoChao(ctx, u.quadril[0], -u.quadril[1] - 45)
        cesta(ctx, t, 'atras')
        if (t > ENTERRA) bola(ctx, ondeBola(t), 8.6, t * 9, linhasDaBola.basquete)
        cesta(ctx, t, 'frente')
        if (t > 0.5 && t < ENTERRA + 0.12) rastro(ctx, naMao, t, 0.2, 9)
        poeira(ctx, [-12, 0], t - 0.54, 9, -1)
        poeira(ctx, [40, 0], t - 2.44, 13)
        impacto(ctx, aro, t - ENTERRA, 40)
        urso(ctx, u, { naMao: () => { if (t <= ENTERRA) bola(ctx, naMao(t), 8.6, 0.6, linhasDaBola.basquete) } })
        estilhacos(ctx, [92, -170], t - ENTERRA, { n: 26, forca: 170, angulo: -150, abertura: 200, tamanho: 4, forma: 'caco' })
    },
}
