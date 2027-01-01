import { aosSaltos, atuar, bola, chao, chapa, cores, estilhacos, foco, impacto, limitar, naQuadra, passagem, poeira, rastro, sombraNoChao, traco, trajeto, urso, valor, velocidade, voo, type Cena, type Corpo, type Ponto } from './motor'

const BATE = 1.72
const FURA = BATE + 0.11

/** A rally too fast to follow, a high ball, and the smash that breaks the table. */
export const heroi = atuar([
    { em: 0, q: [-50, -36], t: 24, h: -4, m: [-22, -58], n: [-34, -50], p: [-66, -5], l: [-36, -5] },
    { em: 0.1, q: [-51, -36], t: 20, m: [-42, -48], n: [-26, -54] },
    { em: 0.18, q: [-47, -36], t: 26, m: [-10, -66], n: [-40, -50] },
    { em: 0.24, q: [-47, -36], t: 28, m: [-6, -68], n: [-42, -50] },
    { em: 0.36, q: [-52, -36], t: 18, m: [-34, -52], n: [-24, -56] },
    { em: 0.44, q: [-46, -36], t: 28, h: -6, m: [-6, -68], n: [-40, -50] },
    { em: 0.5, q: [-46, -36], t: 30, m: [-4, -69], n: [-42, -50] },
    { em: 0.62, q: [-52, -36], t: 18, m: [-36, -50], n: [-24, -56] },
    { em: 0.7, q: [-46, -36], t: 28, h: -8, m: [-8, -70], n: [-40, -50] },
    { em: 0.94, q: [-48, -33], t: 20, h: -30, m: [-52, -46], n: [-14, -76], cm: 0.4 },
    { em: 1.08, q: [-42, -52], t: 4, h: -34, m: [-62, -84], n: [-6, -106], p: [-56, -12], l: [-36, -14], cm: -0.8 },
    { em: 1.26, q: [-36, -78], t: -10, c: -10, h: -28, b: 0.7, m: [-68, -124], n: [-2, -128], p: [-64, -50], l: [-28, -44], cm: -0.9 },
    { em: 1.6, q: [-28, -84], t: -10, c: -12, h: -20, b: 1, m: [-60, -134], n: [4, -134], p: [-60, -60], l: [-16, -52], cm: -0.9 },
    { em: BATE, q: [-22, -80], t: 22, c: 8, h: 6, b: 1, m: [16, -122], n: [6, -84], p: [-48, -52], l: [-6, -44], cm: -0.5 },
    { em: 1.86, q: [-20, -64], t: 36, c: 12, h: 16, b: 1, m: [16, -66], n: [-26, -66], p: [-40, -36], l: [-12, -26], cm: 0.6 },
    { em: 2.06, q: [-26, -35], t: 26, c: 4, h: 2, m: [2, -44], n: [-52, -50], p: [-44, -5], l: [-12, -5], cm: 1, cn: -1 },
    { em: 2.5, q: [-30, -45], t: -8, c: -8, h: -26, b: 1, m: [0, -96], n: [-68, -62], p: [-44, -5], l: [-12, -5], cm: 0.8 },
    { em: 3.1, f: 1, q: [-30, -44], t: -10, h: -30, b: 1, m: [1, -100], n: [-70, -64] },
])
const angulo = valor([[0, -30], [0.1, 20], [0.18, -20], [0.24, -70], [0.36, 20], [0.44, -20], [0.5, -70], [0.62, 20], [0.7, -20], [0.94, -160], [1.08, -110], [1.26, -104], [1.6, -100], [BATE, -14], [1.86, 60], [2.06, 0], [2.5, -76], [3.1, -80]])

function raquete(ctx: CanvasRenderingContext2D, u: Corpo, giro: number) {
    ctx.save()
    ctx.translate(u.maoP[0], u.maoP[1])
    ctx.rotate((giro * Math.PI) / 180)
    // A black blade, with a white edge and the grip in sight: all white, it was taken for a ball.
    traco(ctx, 'M0 0H15', 7.4, cores.preto)
    traco(ctx, 'M0 0H15', 3.6)
    const lamina = 'M13 -4C15 -11 22 -13 28 -11.6C36 -10 38 -4 38 0C38 4 36 10 28 11.6C22 13 15 11 13 4Z'
    traco(ctx, lamina, 7, cores.preto)
    chapa(ctx, lamina, cores.preto, 0)
    traco(ctx, lamina, 2.2)
    ctx.restore()
}

/** The middle of the racket: it is where the ball is met, in the rally and in the smash. */
const centro = (t: number): Ponto => { const u = heroi(t); const a = (angulo(t) * Math.PI) / 180; return [u.maoP[0] + Math.cos(a) * 24, u.maoP[1] + Math.sin(a) * 24] }
const golpe = centro(BATE)

/** The table: 76 cm high, with the net across it. It is a little shorter than a real one, to be whole in the card. */
const ALTO = 42
const [PONTA, REDE, FIM] = [12, 66, 120]
const LARGO = 42
const furo: Ponto = [76, -ALTO]
const troca = aosSaltos([
    [0, 100, -62], [0.08, 38, -47], [0.18, ...centro(0.18)], [0.25, 96, -47], [0.31, 128, -66], [0.375, 38, -47],
    [0.44, ...centro(0.44)], [0.51, 98, -47], [0.57, 128, -66], [0.635, 38, -47], [0.7, ...centro(0.7)],
])
const alta = trajeto([[0.7, ...centro(0.7)], [0.86, 84, -104], [1.2, 70, -180], [1.56, golpe[0] + 6, golpe[1] - 26], [BATE, golpe[0], golpe[1]]])
const desce = voo(golpe, [furo[0] + ((furo[0] - golpe[0]) * (ALTO - 4)) / (-ALTO - golpe[1]), -4], BATE, BATE + 0.16, 0)
const ondeBola = (t: number) => (t < 0.7 ? troca(t) : t < BATE ? alta(t) : desce(t))

/** Legs, top and net. After the smash the top is two halves, that fall towards the hole. */
function desenharMesa(ctx: CanvasRenderingContext2D, tau: number) {
    const cai = tau < 0 ? 0 : limitar(tau / 0.3) ** 2
    const volta = tau > 0.3 ? Math.sin((tau - 0.3) * 30) * 0.04 * Math.exp(-(tau - 0.3) * 8) : 0
    for (const z of [-32, 32]) for (const x of [PONTA + 12, FIM - 12]) {
        const perna = `M${naQuadra(x, -ALTO + 3, z)}L${naQuadra(x, -1, z)}`
        traco(ctx, perna, 7, cores.preto)
        traco(ctx, perna, 3.4)
    }
    for (const [borda, lado] of [[PONTA, 1], [FIM, -1]] as const) {
        const eixo = borda + 12 * lado
        const giro = lado * (cai * 0.66 + volta)
        const em = (x: number, z: number, y = 0): Ponto => naQuadra(eixo + (x - eixo) * Math.cos(giro) - y * Math.sin(giro), -ALTO + (x - eixo) * Math.sin(giro) + y * Math.cos(giro), z)
        // Where it breaks, in teeth.
        const quebra = Array.from({ length: 7 }, (_, i): [number, number] => [REDE + (cai ? (i % 2 ? 5 : -4) : 0), LARGO * (i / 3 - 1)])
        const tampo = `M${em(borda, -LARGO)}L${quebra.map(([x, z]) => em(x, z)).join('L')}L${em(borda, LARGO)}Z`
        const lateral = `M${em(borda, LARGO)}L${em(quebra[6][0], LARGO)}L${em(quebra[6][0], LARGO, 6)}L${em(borda, LARGO, 6)}Z`
        chapa(ctx, lateral, cores.preto, 3.4)
        chapa(ctx, tampo, cores.branco, 3.4)
        chapa(ctx, lateral, cores.preto)
        traco(ctx, `M${em(borda, 0)}L${em(quebra[3][0], 0)}`, 1.2, cores.vermelho)
    }
    if (cai) return
    const canto = (z: number, y: number) => naQuadra(REDE, -ALTO - y, z).join(' ')
    let fios = ''
    for (let z = -42; z <= 42; z += 7) fios += `M${canto(z, 0)}L${canto(z, 9)}`
    for (const y of [3, 6]) fios += `M${canto(-48, y)}L${canto(48, y)}`
    chapa(ctx, `M${canto(-48, 0)}L${canto(-48, 9)}L${canto(48, 9)}L${canto(48, 0)}Z`, 'rgb(192 0 0 / 0.55)')
    traco(ctx, fios, 0.8, cores.preto)
    const faixa = `M${canto(-48, -2)}L${canto(-48, 9)}L${canto(48, 9)}L${canto(48, -2)}`
    traco(ctx, faixa, 5, cores.preto)
    traco(ctx, faixa, 2.4)
}

const camera = trajeto([[0, 32, -70], [0.8, 32, -74], [1.3, 30, -104], [1.62, 30, -106], [1.9, 32, -78], [3.1, 30, -74]])
const perto = valor([[0, 0.82], [0.8, 0.82], [1.6, 0.8], [1.86, 0.79], [3.1, 0.85]])

export const tenisDeMesa: Cena = {
    dura: 3.1,
    capa: 1.6,
    camera: (t) => ({ em: camera(t), perto: perto(t) }),
    tremores: [[0.18, 1.5], [0.44, 1.5], [0.7, 1.5], [FURA, 9]],
    desenhar(ctx, t) {
        const u = heroi(t)
        const tau = t - FURA
        foco(ctx, [-6, -118], t, passagem(t, 1.05, 1.25) * (1 - passagem(t, BATE, BATE + 0.1)), 78)
        velocidade(ctx, [20, -70], t, 0, 0.4 * (1 - passagem(t, 0.7, 0.95)))
        velocidade(ctx, [30, -90], t, 70, 0.8 * passagem(t, BATE, BATE + 0.03) * (1 - passagem(t, FURA, FURA + 0.3)))
        chao(ctx)
        sombraNoChao(ctx, 68, 0, 66)
        sombraNoChao(ctx, u.quadril[0], -u.quadril[1] - 40)
        desenharMesa(ctx, tau)
        for (const quando of [0.18, 0.44, 0.7]) impacto(ctx, centro(quando), t - quando, 13, quando * 9)
        poeira(ctx, [-40, 0], t - 1.04, 9)
        impacto(ctx, golpe, t - BATE, 30, 4)
        impacto(ctx, furo, tau, 48, 6)
        urso(ctx, u, { naMao: (v) => raquete(ctx, v, angulo(t)) })
        if (t < BATE + 0.24) rastro(ctx, ondeBola, t, t < 0.9 ? 0.09 : 0.12, 4.6)
        if (t < BATE + 0.16) bola(ctx, ondeBola(t), 4.2, 0)
        estilhacos(ctx, furo, tau, { n: 34, forca: 280, abertura: 170, tamanho: 5, forma: 'caco' })
        poeira(ctx, [70, 0], tau, 16, 0, 7)
    },
}
