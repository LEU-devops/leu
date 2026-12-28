import { atuar, bico, bola, cores, estilhacos, foco, gol, grama, gramado, gramaNaFrente, impacto, linhaDeBase, linhasDaBola, passagem, poeira, puxarRede, rastro, sombraNoChao, traco, trajeto, urso, valor, velocidade, voo, type Cena, type Gol, type Ponto } from './motor'

const CHUTE = 1.5
const GOL = CHUTE + 0.24

/** Bicycle kick: the back to the goal, the body turns in the air and the foot meets the ball upside down. */
const heroi = atuar([
    { em: 0, q: [6, -42], t: 10, h: -20, m: [22, -52], n: [-6, -56], p: [-6, -5], l: [14, -5] },
    { em: 0.34, f: 0.4, q: [4, -33], t: 26, c: 8, h: -34, m: [-14, -40], n: [-10, -44], p: [-8, -5], l: [14, -5], cm: -1, cn: -1 },
    { em: 0.56, q: [2, -62], t: -14, h: -40, m: [-14, -96], n: [8, -100], p: [6, -20], l: [22, -50], cm: 0.5, cn: 0.5 },
    { em: 0.84, q: [-2, -92], t: -58, c: -4, h: -70, b: 0.5, m: [-52, -82], n: [-36, -120], p: [30, -76], l: [18, -124], cm: 0.4, cn: 0.3 },
    { em: 1.36, q: [-4, -100], t: -88, c: -4, h: -96, b: 1, m: [-54, -72], n: [-52, -112], p: [22, -72], l: [10, -140], cm: 0.4, cn: 0.3, jp: -1, jl: -0.6 },
    { em: CHUTE, q: [-4, -98], t: -98, c: 4, h: -104, b: 1, m: [-52, -66], n: [-56, -106], p: [-14, -141], l: [34, -84], jp: -0.4, jl: -1 },
    { em: 1.68, q: [-6, -88], t: -106, c: 10, h: -108, m: [-46, -54], n: [-56, -92], p: [-42, -110], l: [28, -66], jp: -0.6 },
    { em: 1.98, q: [-10, -44], t: -100, c: 14, h: -96, b: 0.3, m: [-48, -10], n: [-52, -24], p: [2, -78], l: [24, -52], jp: -1 },
    { em: 2.12, q: [-10, -15], t: -84, c: 16, h: -76, m: [-46, -6], n: [-30, -8], p: [16, -46], l: [30, -30] },
    { em: 2.4, q: [-8, -22], t: -30, c: 10, h: -20, b: 0.4, m: [-36, -6], n: [8, -30], p: [8, -12], l: [28, -5] },
    { em: 2.6, q: [4, -36], t: 16, c: 4, h: -14, b: 0.7, m: [-6, -50], n: [26, -54], p: [4, -5], l: [28, -5], cm: 1, cn: 1 },
    { em: 2.84, f: 1, q: [14, -44], t: -4, c: -8, h: -24, b: 1, m: [44, -96], n: [-20, -92], p: [4, -5], l: [28, -5], cm: 0.6, cn: -0.6 },
    { em: 3.2, f: 1, q: [14, -44], t: -6, h: -28, m: [46, -98], n: [-22, -96] },
])

const pe = (t: number): Ponto => { const u = heroi(t); return bico(u.peP, u.pontaP) }
/** The instep meets the ball: it is where the foot is, a radius ahead of it. */
const encontro: Ponto = [pe(CHUTE)[0] - 6, pe(CHUTE)[1] - 5]
/** 2.44 m high, and wide as a real one is when seen from the side. */
const alvo: Gol = { x: -14, lado: -1, alto: 134, largo: 158, fundo: 32 }
const naRede: Ponto = [-116, -80]
const vem = trajeto([[0, 92, -124], [0.6, 46, -170], [1.1, 4, -172], [CHUTE, encontro[0], encontro[1]]])
const vai = voo(encontro, naRede, CHUTE, GOL, 0)
const morre = voo(naRede, [-112, -8], GOL, GOL + 0.42, 0)
const quica = voo([-112, -8], [-103, -7], GOL + 0.42, GOL + 0.72, 9)
const ondeBola = (t: number): Ponto => (t < CHUTE ? vem(t) : t < GOL ? vai(t) : t < GOL + 0.42 ? morre(t) : t < GOL + 0.72 ? quica(t) : [-103, -7])

const camera = trajeto([[0, -72, -76], [0.5, -72, -76], [1.1, -72, -82], [CHUTE, -72, -82], [2, -72, -75], [3.2, -72, -75]])
const perto = valor([[0, 0.72], [0.5, 0.72], [1.4, 0.75], [1.62, 0.71], [2.2, 0.73], [3.2, 0.74]])

export const futebol: Cena = {
    dura: 3.2,
    capa: CHUTE + 0.035,
    largo: 258,
    piso: grama.sombra,
    camera: (t) => ({ em: camera(t), perto: perto(t) }),
    tremores: [[CHUTE, 6], [2.08, 4]],
    desenhar(ctx, t) {
        const u = heroi(t)
        foco(ctx, [-6, -116], t, passagem(t, 0.8, 1.05) * (1 - passagem(t, CHUTE, CHUTE + 0.1)))
        velocidade(ctx, [-40, -90], t, 218, 0.7 * passagem(t, CHUTE, CHUTE + 0.03) * (1 - passagem(t, GOL, GOL + 0.25)))
        gramado(ctx, alvo.largo, -1)
        traco(ctx, linhaDeBase(alvo.x, alvo.largo, -1), 2, 'rgb(255 255 255 / 0.85)')
        const puxa = puxarRede(t - GOL, 36)
        gol(ctx, alvo, puxa, naRede[1])
        if (t >= CHUTE + 0.1) {
            if (t < GOL + 0.2) rastro(ctx, ondeBola, t, 0.17, 10)
            bola(ctx, ondeBola(t), 8, t < GOL ? t * 14 : 2, linhasDaBola.futebol)
        }
        sombraNoChao(ctx, u.quadril[0], -u.quadril[1] - 45, 28)
        if (t > CHUTE - 0.02 && t < CHUTE + 0.2) rastro(ctx, pe, t, 0.13, 11)
        if (t < CHUTE) rastro(ctx, vem, t, 0.12, 6, cores.branco, 0.4)
        poeira(ctx, [2, 0], t - 0.5, 9)
        poeira(ctx, [-16, 0], t - 2.06, 14)
        estilhacos(ctx, [-16, -2], t - 2.06, { n: 22, forca: 140, tamanho: 2.8, abertura: 130, forma: 'caco', cor: grama.clara })
        estilhacos(ctx, [4, -2], t - 0.5, { n: 10, forca: 90, tamanho: 2.2, abertura: 120, forma: 'caco', cor: grama.clara, semente: 3 })
        impacto(ctx, encontro, t - CHUTE, 44, 2)
        urso(ctx, u, { bracoAtras: t > 2.62 })
        gramaNaFrente(ctx, -300, 300)
        if (t < CHUTE + 0.1) {
            if (t >= CHUTE) rastro(ctx, ondeBola, t, t - CHUTE, 10)
            bola(ctx, ondeBola(t), 8, t * 14, linhasDaBola.futebol)
        }
    },
}
