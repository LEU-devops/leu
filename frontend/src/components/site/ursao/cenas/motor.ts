/*
 * Engine of the scenes of the Ursão (cards of /times). Every scene is a pure function of the time: the same second always draws
 * the same picture, so a card can stop at its best moment and start again from there. The world has the floor at y = 0 and
 * y grows downwards; the Ursão is about 105 tall and looks to the right. He has 1.90 m, so one metre is 55: goals, nets and the
 * hoop have their real heights.
 */

export type Ponto = [x: number, y: number]

export const cores = { fundo: '#c00000', escuro: '#8f0000', fechado: '#5e0000', vermelho: '#c00000', preto: '#0a0a0a', branco: '#ffffff' } as const

const rad = Math.PI / 180
export const limitar = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v))
/** 0 before `a`, 1 after `b`, smooth in between. */
export const passagem = (t: number, a: number, b: number) => { const k = limitar((t - a) / (b - a)); return k * k * (3 - 2 * k) }
export const entre = (a: Ponto, b: Ponto, k: number): Ponto => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]
export const mais = (a: Ponto, b: Ponto): Ponto => [a[0] + b[0], a[1] + b[1]]
/** The same "random" number for the same `n`. */
export const acaso = (n: number) => { const v = Math.sin(n * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v) }

/* ------------------------------------------------------------------ Keys */

/** Smooth curve through the keys, that passes exactly on each one. `f` (0 to 1): how much it holds at that key instead of flowing through it. */
function curva(tempos: number[], valores: number[][], firmes: number[], t: number): number[] {
    const n = tempos.length
    if (t <= tempos[0]) return valores[0]
    if (t >= tempos[n - 1]) return valores[n - 1]
    let i = 0
    while (t > tempos[i + 1]) i++
    const [t0, t1] = [tempos[i], tempos[i + 1]]
    const d = t1 - t0
    const u = (t - t0) / d
    const u2 = u * u
    const u3 = u2 * u
    return valores[i].map((a, c) => {
        const b = valores[i + 1][c]
        const ta = i > 0 ? ((b - valores[i - 1][c]) / (t1 - tempos[i - 1])) * (1 - firmes[i]) : 0
        const tb = i + 2 < n ? ((valores[i + 2][c] - a) / (tempos[i + 2] - t0)) * (1 - firmes[i + 1]) : 0
        return (2 * u3 - 3 * u2 + 1) * a + (u3 - 2 * u2 + u) * d * ta + (3 * u2 - 2 * u3) * b + (u3 - u2) * d * tb
    })
}

/** Path of a point (a ball, the camera) through its keys: [time, x, y, hold]. */
export function trajeto(chaves: [t: number, x: number, y: number, f?: number][]): (t: number) => Ponto {
    const tempos = chaves.map((c) => c[0])
    const valores = chaves.map((c) => [c[1], c[2]])
    const firmes = chaves.map((c) => c[3] ?? 0)
    return (t) => curva(tempos, valores, firmes, t) as Ponto
}

/** A number through its keys: [time, value, hold]. */
export function valor(chaves: [t: number, v: number, f?: number][]): (t: number) => number {
    const f = trajeto(chaves.map(([t, v, firme]) => [t, v, 0, firme]))
    return (t) => f(t)[0]
}

/** Path with corners: a ball that bounces goes straight from one point to the next. */
export const aosSaltos = (chaves: [t: number, x: number, y: number][]) => (t: number): Ponto => {
    const depois = chaves.findIndex((c) => c[0] > t)
    const i = depois < 0 ? chaves.length - 1 : Math.max(1, depois)
    const [[t0, ...a], [t1, ...b]] = [chaves[i - 1], chaves[i]]
    return entre(a, b, limitar((t - t0) / (t1 - t0)))
}

/** Flight from `a` to `b` between two moments, with the height of an arc over the straight line. */
export const voo = (a: Ponto, b: Ponto, t0: number, t1: number, arco: number) => (t: number): Ponto => {
    const k = (t - t0) / (t1 - t0)
    return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k - arco * 4 * k * (1 - k)]
}

/* ------------------------------------------------------------------ Skeleton */

/**
 * A key of the Ursão. What a key leaves out stays as in the one before.
 * q: hips. t: lean of the body, in degrees (0 upright, positive forward). c: curve of the back (positive closes the belly).
 * g: turn of the shoulders (1: the near one ahead). h: head (0 looks ahead, positive down). b: mouth (0 to 1).
 * m, n: near and far hand. p, l: near and far foot (at the ankle; -5 is standing on the floor).
 * em, en, kp, kl: side the elbows and the knees bend to (1 or -1; 0 is a limb that points to whoever is looking).
 */
export interface Chave {
    em: number
    f?: number
    q?: Ponto; t?: number; c?: number; g?: number; h?: number; b?: number
    m?: Ponto; n?: Ponto; p?: Ponto; l?: Ponto
    cm?: number; cn?: number; jp?: number; jl?: number
    /** Feet: turned from their natural angle, in degrees. */
    ap?: number; al?: number
}

const padrao = { q: [0, -45] as Ponto, t: 0, c: 0, g: 0, h: 0, b: 0, m: [16, -48] as Ponto, n: [18, -50] as Ponto, p: [-4, -5] as Ponto, l: [6, -5] as Ponto, cm: 1, cn: 1, jp: -1, jl: -1, ap: 0, al: 0 }
type Pose = typeof padrao

const achatar = (p: Pose) => [...p.q, p.t, p.c, p.g, p.h, p.b, ...p.m, ...p.n, ...p.p, ...p.l, p.cm, p.cn, p.jp, p.jl, p.ap, p.al]

/** Joints of the Ursão in one moment. */
export interface Corpo {
    quadril: Ponto; cintura: Ponto; peito: Ponto; cabeca: Ponto; giroCabeca: number; boca: number
    maoP: Ponto; maoL: Ponto; cotoveloP: Ponto; cotoveloL: Ponto; ombroP: Ponto; ombroL: Ponto
    peP: Ponto; peL: Ponto; joelhoP: Ponto; joelhoL: Ponto; coxaP: Ponto; coxaL: Ponto; pontaP: number; pontaL: number
    inclinacao: number
}

const BRACO = [20, 20] as const
const PERNA = [22, 22] as const

/** Where the elbow or the knee goes for the hand or the foot to get to `alvo`, and how far it really gets. */
function dobrar(de: Ponto, alvo: Ponto, [a, b]: readonly [number, number], lado: number): [Ponto, Ponto] {
    const dx = alvo[0] - de[0]
    const dy = alvo[1] - de[1]
    const real = Math.hypot(dx, dy) || 0.01
    const d = limitar(real, 6, a + b - 0.05)
    const ang = Math.atan2(dy, dx)
    const abre = Math.acos(limitar((a * a + d * d - b * b) / (2 * a * d), -1, 1)) * lado
    return [[de[0] + a * Math.cos(ang + abre), de[1] + a * Math.sin(ang + abre)], [de[0] + d * Math.cos(ang), de[1] + d * Math.sin(ang)]]
}

const subir = (de: Ponto, graus: number, quanto: number): Ponto => [de[0] + Math.sin(graus * rad) * quanto, de[1] - Math.cos(graus * rad) * quanto]

const membros = [
    { raiz: 'ombroP', meio: 'cotoveloP', fim: 'maoP', alvo: 7, lado: 15, ossos: BRACO, piso: -6 },
    { raiz: 'ombroL', meio: 'cotoveloL', fim: 'maoL', alvo: 9, lado: 16, ossos: BRACO, piso: -6 },
    { raiz: 'coxaP', meio: 'joelhoP', fim: 'peP', alvo: 11, lado: 17, ossos: PERNA, piso: -5 },
    { raiz: 'coxaL', meio: 'joelhoL', fim: 'peL', alvo: 13, lado: 18, ossos: PERNA, piso: -5 },
] as const

/** A limb by its joints: angle of the first bone, how much the second one bends from it, and its length (short when it points to whoever looks). */
type Giro = [primeiro: number, dobra: number, comprido: number]

/** The body of a pose. `giros`: limbs that go by their joints; the others take the hand or the foot to its point. `piso`: nothing goes below the floor. */
function montar(v: number[], giros: (Giro | null)[] = [], piso = true): Corpo {
    const [qx, qy, t, c, g, h, b] = v
    const [ap, al] = [v[19], v[20]]
    const quadril: Ponto = [qx, qy]
    const cintura = subir(quadril, t - c * 0.35, 15)
    const peito = subir(cintura, t + c, 17)
    const frente = (t + c) * rad
    const aoLado = (centro: Ponto, quanto: number): Ponto => [centro[0] + Math.cos(frente) * quanto, centro[1] + Math.sin(frente) * quanto]
    const cabeca = subir(peito, t + c * 0.8 + limitar(h, -60, 60) * 0.35, 19)
    const u = {
        quadril, cintura, peito, cabeca, giroCabeca: h, boca: limitar(b), inclinacao: t + c,
        ombroP: aoLado(peito, -1 + g * 8), ombroL: aoLado(peito, 3 - g * 8), coxaP: aoLado(quadril, -1 + g * 2), coxaL: aoLado(quadril, 2 - g * 2),
    } as Corpo
    membros.forEach(({ raiz, meio, fim, alvo, lado, ossos, piso: baixo }, i) => {
        const giro = giros[i]
        const de = u[raiz]
        if (giro) {
            const [a, dobra, comprido] = giro
            u[meio] = [de[0] + Math.cos(a) * ossos[0], de[1] + Math.sin(a) * ossos[0]]
            u[fim] = [u[meio][0] + Math.cos(a + dobra) * comprido, u[meio][1] + Math.sin(a + dobra) * comprido]
        } else [u[meio], u[fim]] = dobrar(de, [v[alvo], v[alvo + 1]], ossos, v[lado])
        if (piso && u[fim][1] > baixo) [u[meio], u[fim]] = dobrar(de, [u[fim][0], baixo], ossos, giro ? (giro[1] < 0 ? 1 : -1) : v[lado])
    })
    // On the floor the foot is flat; in the air it follows the leg.
    const ponta = (joelho: Ponto, pe: Ponto, extra: number) => (Math.atan2(pe[1] - joelho[1], pe[0] - joelho[0]) / rad - 62) * passagem(-pe[1], 6, 16) + extra
    u.pontaP = ponta(u.joelhoP, u.peP, ap)
    u.pontaL = ponta(u.joelhoL, u.peL, al)
    return u
}

/** The same angle, between half a turn back and half a turn ahead. */
const meiaVolta = (a: number) => Math.atan2(Math.sin(a), Math.cos(a))
const direcao = (a: Ponto, b: Ponto) => Math.atan2(b[1] - a[1], b[0] - a[0])

/**
 * The Ursão through its keys. Between two of them, a hand or a foot that stays at the same point is held there (a foot on the
 * floor, a hand on the rim), and one that moves goes by its joints, in an arc, as an arm swings.
 */
export function atuar(chaves: Chave[], { piso = true } = {}): (t: number) => Corpo {
    let atual: Pose = padrao
    const poses = chaves.map((chave) => (atual = { ...atual, ...chave }))
    const tempos = chaves.map((c) => c.em)
    const valores = poses.map(achatar)
    const firmes = chaves.map((c) => c.f ?? 0)
    const corpos = valores.map((v) => montar(v, [], piso))
    const giros = membros.map(({ raiz, meio, fim }) => {
        let antes = 0
        return corpos.map((u, i): Giro => {
            const a = direcao(u[raiz], u[meio])
            antes = i ? antes + meiaVolta(a - antes) : a
            return [antes, meiaVolta(direcao(u[meio], u[fim]) - a), Math.hypot(u[fim][0] - u[meio][0], u[fim][1] - u[meio][1])]
        })
    })
    const presos = membros.map(({ alvo }) => valores.map((v, i) => i + 1 < valores.length && Math.hypot(valores[i + 1][alvo] - v[alvo], valores[i + 1][alvo + 1] - v[alvo + 1]) < 3))
    return (t) => {
        let i = 0
        while (i < tempos.length - 2 && t > tempos[i + 1]) i++
        return montar(curva(tempos, valores, firmes, t), membros.map((_, k) => (presos[k][i] ? null : (curva(tempos, giros[k], firmes, t) as Giro))), piso)
    }
}

/** The same body with a hand taken to a point: the second hand on a bat, the fingers on a keyboard. */
export function levar(u: Corpo, qual: 'P' | 'L', alvo: Ponto, lado = 1): Corpo {
    const [cotovelo, mao] = dobrar(u[`ombro${qual}`], alvo, BRACO, lado)
    return { ...u, [`cotovelo${qual}`]: cotovelo, [`mao${qual}`]: mao }
}

/** Tip of a foot: what meets the ball in a shot. */
export const bico = (pe: Ponto, ponta: number): Ponto => [pe[0] + Math.cos(ponta * rad) * 11, pe[1] + Math.sin(ponta * rad) * 11]

/* ------------------------------------------------------------------ Drawing */

type Pincel = CanvasRenderingContext2D

/** Two circles and what is between them. */
function capsula(d: Path2D, a: Ponto, ra: number, b: Ponto, rb: number) {
    const dist = Math.hypot(b[0] - a[0], b[1] - a[1])
    if (dist <= Math.abs(ra - rb) + 0.01) {
        const [c, r] = ra > rb ? [a, ra] : [b, rb]
        d.moveTo(c[0] + r, c[1])
        d.arc(c[0], c[1], r, 0, Math.PI * 2)
        d.closePath()
        return
    }
    const ang = Math.atan2(b[1] - a[1], b[0] - a[0])
    const abre = Math.acos((ra - rb) / dist)
    d.moveTo(a[0] + ra * Math.cos(ang + abre), a[1] + ra * Math.sin(ang + abre))
    d.arc(a[0], a[1], ra, ang + abre, ang - abre + Math.PI * 2)
    d.arc(b[0], b[1], rb, ang - abre, ang + abre)
    d.closePath()
}

/** How the Ursão is painted: outline, the side in the shade and the side in the light. `opaco`: a dark figure, for a rival. */
export interface Tinta { traco: string; sombra: string; luz: string }
export const tintaUrso: Tinta = { traco: cores.preto, sombra: cores.preto, luz: cores.branco }
export const tintaRival: Tinta = { traco: cores.branco, sombra: cores.preto, luz: '#2b2b2b' }

/** A part of the body: outline, shade and, on the side of the light, white. */
function parte(ctx: Pincel, d: Path2D, sombra: Ponto, tinta: Tinta, traco = 3) {
    ctx.lineJoin = 'round'
    ctx.lineWidth = traco
    ctx.strokeStyle = tinta.traco
    ctx.stroke(d)
    ctx.fillStyle = tinta.sombra
    ctx.fill(d)
    ctx.save()
    ctx.clip(d)
    ctx.translate(-sombra[0], -sombra[1])
    ctx.fillStyle = tinta.luz
    ctx.fill(d)
    ctx.restore()
}

/** Three claws at the end of a hand or a foot. */
function garras(ctx: Pincel, ponta: Ponto, angulo: number, r: number, tinta: Tinta) {
    ctx.save()
    ctx.translate(ponta[0], ponta[1])
    ctx.rotate(angulo)
    ctx.fillStyle = tinta.traco
    ctx.beginPath()
    for (const y of [-0.62, 0, 0.62]) {
        ctx.moveTo(r * 0.62, r * (y - 0.24))
        ctx.lineTo(r * 1.42, r * (y * 1.05 + 0.06))
        ctx.lineTo(r * 0.62, r * (y + 0.24))
        ctx.closePath()
    }
    ctx.fill()
    ctx.restore()
}

function braco(ctx: Pincel, ombro: Ponto, cotovelo: Ponto, mao: Ponto, tinta: Tinta, longe: boolean) {
    const d = new Path2D()
    capsula(d, ombro, 9, cotovelo, 6.4)
    capsula(d, cotovelo, 6.6, mao, 6.8)
    const ang = Math.atan2(mao[1] - cotovelo[1], mao[0] - cotovelo[0])
    const palma: Ponto = [mao[0] + Math.cos(ang) * 3, mao[1] + Math.sin(ang) * 3]
    capsula(d, mao, 7, palma, 7.8)
    parte(ctx, d, longe ? [5.8, 6.8] : [3.4, 4.6], tinta)
    garras(ctx, palma, ang, 7.8, tinta)
}

function perna(ctx: Pincel, coxa: Ponto, joelho: Ponto, pe: Ponto, ponta: number, tinta: Tinta, longe: boolean) {
    const d = new Path2D()
    capsula(d, coxa, 12, joelho, 8.6)
    capsula(d, joelho, 8.6, pe, 6.4)
    const a = ponta * rad
    const dedo: Ponto = [pe[0] + Math.cos(a) * 9.5, pe[1] + Math.sin(a) * 9.5]
    const calcanhar: Ponto = [pe[0] - Math.cos(a) * 2, pe[1] - Math.sin(a) * 2]
    capsula(d, calcanhar, 5.4, dedo, 4.9)
    parte(ctx, d, longe ? [7, 6.6] : [4.4, 4.6], tinta)
    garras(ctx, dedo, a, 4.9, tinta)
}

const orelhas = new Path2D('M-12.2 -10a5 5 0 1 0 10 0a5 5 0 1 0 -10 0ZM-1.6 -13a4.6 4.6 0 1 0 9.2 0a4.6 4.6 0 1 0 -9.2 0Z')
const miolos = new Path2D('M-9.4 -10.6a2.3 2.3 0 1 0 4.6 0a2.3 2.3 0 1 0 -4.6 0ZM1 -13.6a2 2 0 1 0 4 0a2 2 0 1 0 -4 0Z')
const cranio = new Path2D('M-12 1C-13 -7 -7 -13 1 -13C7 -13 11 -10 13 -6.4L20.5 -3.4C23.4 -2.2 24 1 22.4 3.4C21 5.6 18 6 15 5.9L8 6.4L6 11L2.6 7.8L0.6 13.6L-3.2 8.6L-7 14L-8.4 7.4L-13 9.6Z')
const queixo = new Path2D('M-1 3L8 3.4L18.6 4.4C20.8 5.2 20 8.4 17.6 9L9 10.6C4 11 0 8.6 -1 3Z')
const olho = new Path2D('M7.4 -5.8L14 -3.2L9.6 -1.9C8.2 -2.6 7.4 -4 7.4 -5.8Z')
const nariz = new Path2D('M18.4 -4.6C21.8 -5.2 24.8 -3.2 24.2 -0.8C23.6 1 20 0.2 18.4 -4.6Z')
const dentes = new Path2D('M12 5.6L13.4 9L15 5.6ZM16.6 5.4L17.8 8.6L19.4 5Z')

function cabeca(ctx: Pincel, { cabeca: em, giroCabeca, boca }: Corpo, tinta: Tinta, enfeite?: () => void) {
    const cor = giroCabeca * rad
    // The light stays where it is when the head turns.
    const luz = (x: number, y: number): Ponto => [x * Math.cos(cor) + y * Math.sin(cor), y * Math.cos(cor) - x * Math.sin(cor)]
    ctx.save()
    ctx.translate(em[0], em[1])
    ctx.rotate(cor)
    parte(ctx, orelhas, luz(1.4, 1.6), tinta)
    ctx.fillStyle = tinta.traco
    ctx.fill(miolos)
    ctx.save()
    ctx.translate(-1, 3)
    ctx.rotate(boca * 34 * rad)
    ctx.translate(1, -3)
    parte(ctx, queixo, luz(1, 2.6), tinta)
    ctx.restore()
    if (boca > 0.12) {
        ctx.fillStyle = tinta.luz
        ctx.fill(dentes)
    }
    parte(ctx, cranio, luz(2.6, 3.4), tinta)
    ctx.fillStyle = tinta.traco
    ctx.fill(olho)
    ctx.fill(nariz)
    enfeite?.()
    ctx.restore()
}

function tronco(ctx: Pincel, u: Corpo, tinta: Tinta) {
    const d = new Path2D()
    const atras = subir(u.quadril, u.inclinacao - 100, 13)
    capsula(d, atras, 3.6, u.quadril, 3)
    capsula(d, u.quadril, 13.4, u.cintura, 14.4)
    capsula(d, u.cintura, 14.4, u.peito, 17)
    capsula(d, u.peito, 13, u.cabeca, 9.5)
    parte(ctx, d, [7.4, 7], tinta)
}

export interface Extras {
    /** Drawn between the body and the near arm: a belt, a jersey. */
    roupa?: (u: Corpo) => void
    /** Drawn right before the near arm, in the near hand: a bat, a racket. */
    naMao?: (u: Corpo) => void
    /** Drawn before everything, in the far hand. */
    naMaoDeLonge?: (u: Corpo) => void
    /** Drawn over the head, from its centre and turned with it: a headset. */
    naCabeca?: () => void
    tinta?: Tinta
    /** The near arm goes behind the head. */
    bracoAtras?: boolean
}

export function urso(ctx: Pincel, u: Corpo, { roupa, naMao, naMaoDeLonge, naCabeca, tinta = tintaUrso, bracoAtras }: Extras = {}) {
    const perto = () => {
        naMao?.(u)
        braco(ctx, u.ombroP, u.cotoveloP, u.maoP, tinta, false)
    }
    naMaoDeLonge?.(u)
    braco(ctx, u.ombroL, u.cotoveloL, u.maoL, tinta, true)
    perna(ctx, u.coxaL, u.joelhoL, u.peL, u.pontaL, tinta, true)
    tronco(ctx, u, tinta)
    perna(ctx, u.coxaP, u.joelhoP, u.peP, u.pontaP, tinta, false)
    roupa?.(u)
    if (bracoAtras) perto()
    cabeca(ctx, u, tinta, naCabeca)
    if (!bracoAtras) perto()
}

/* ------------------------------------------------------------------ Effects */

export function disco(ctx: Pincel, [x, y]: Ponto, r: number, cor: string = cores.branco, traco = 2.4) {
    ctx.beginPath()
    ctx.arc(x, y, r, 0, Math.PI * 2)
    if (traco) {
        ctx.lineWidth = traco
        ctx.strokeStyle = cores.preto
        ctx.stroke()
    }
    ctx.fillStyle = cor
    ctx.fill()
}

/** A ball with its shade and, turning with it, the lines of its sport. */
export function bola(ctx: Pincel, p: Ponto, r: number, giro = 0, linhas?: Path2D) {
    disco(ctx, p, r, cores.preto)
    ctx.save()
    ctx.beginPath()
    ctx.arc(p[0], p[1], r, 0, Math.PI * 2)
    ctx.clip()
    ctx.beginPath()
    ctx.arc(p[0] - r * 0.24, p[1] - r * 0.3, r, 0, Math.PI * 2)
    ctx.fillStyle = cores.branco
    ctx.fill()
    if (linhas) {
        ctx.translate(p[0], p[1])
        ctx.rotate(giro)
        ctx.scale(r, r)
        ctx.lineWidth = 0.17
        ctx.strokeStyle = cores.preto
        ctx.stroke(linhas)
    }
    ctx.restore()
}

/** Lines of the balls, on a circle of radius 1. */
export const linhasDaBola = {
    basquete: new Path2D('M-1 0H1M0 -1V1M-0.72 -0.72Q-0.1 0 -0.72 0.72M0.72 -0.72Q0.1 0 0.72 0.72'),
    volei: new Path2D('M0 0Q-0.2 -0.6 0.3 -1M0 0Q0.6 0.15 0.75 0.75M0 0Q-0.5 0.4 -1 0.15M-0.35 -0.2Q-0.5 -0.7 -0.2 -1M0.45 -0.05Q0.9 0 1 0.35M-0.1 0.4Q-0.5 0.7 -0.8 0.6'),
    futebol: new Path2D('M0 -0.42L0.4 -0.13L0.25 0.34H-0.25L-0.4 -0.13ZM0 -0.42V-1M0.4 -0.13L0.95 -0.3M0.25 0.34L0.6 0.85M-0.25 0.34L-0.6 0.85M-0.4 -0.13L-0.95 -0.3'),
    costura: new Path2D('M-0.75 -0.75Q-0.1 0 -0.75 0.75M0.75 -0.75Q0.1 0 0.75 0.75'),
}

/** The way something just went: a ribbon that gets thinner and fades. `onde` is its path. */
export function rastro(ctx: Pincel, onde: (t: number) => Ponto, t: number, dura: number, largura: number, cor: string = cores.branco, forca = 0.85) {
    const n = 24
    const pontos = Array.from({ length: n + 1 }, (_, i) => onde(t - (dura * i) / n))
    const bordas = pontos.map(([x, y], i) => {
        const [de, ate] = [pontos[Math.min(n, i + 1)], pontos[Math.max(0, i - 1)]]
        const c = Math.hypot(ate[0] - de[0], ate[1] - de[1]) || 1
        const r = (largura * (1 - i / n)) / c
        return [x - (ate[1] - de[1]) * r, y + (ate[0] - de[0]) * r, x + (ate[1] - de[1]) * r, y - (ate[0] - de[0]) * r]
    })
    if (Math.hypot(pontos[0][0] - pontos[n][0], pontos[0][1] - pontos[n][1]) < largura * 0.6) return
    ctx.save()
    ctx.fillStyle = cor
    for (let i = 0; i < n; i++) {
        const [a, b] = [bordas[i], bordas[i + 1]]
        ctx.globalAlpha = forca * (1 - i / n) ** 1.4
        ctx.beginPath()
        ctx.moveTo(a[0], a[1])
        ctx.lineTo(b[0], b[1])
        ctx.lineTo(b[2], b[3])
        ctx.lineTo(a[2], a[3])
        ctx.fill()
    }
    ctx.restore()
}

/** Star of an impact, `tau` seconds after it: spikes that burst and shrink, and a ring that opens. */
export function impacto(ctx: Pincel, [x, y]: Ponto, tau: number, tamanho: number, semente = 1) {
    if (tau < 0 || tau > 0.5) return
    const abre = 1 - (1 - limitar(tau / 0.12)) ** 3
    const some = 1 - passagem(tau, 0.1, 0.34)
    ctx.save()
    ctx.translate(x, y)
    if (some > 0) {
        ctx.beginPath()
        const n = 13
        for (let i = 0; i < n * 2; i++) {
            const a = (i / (n * 2)) * Math.PI * 2 + semente
            const r = tamanho * (i % 2 ? 0.34 * abre * some : (0.7 + 0.55 * acaso(i + semente * 9)) * abre)
            ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r)
        }
        ctx.closePath()
        ctx.globalAlpha = some
        ctx.fillStyle = cores.branco
        ctx.fill()
    }
    const k = limitar(tau / 0.45)
    ctx.globalAlpha = (1 - k) * 0.9
    ctx.beginPath()
    ctx.arc(0, 0, tamanho * (0.5 + 1.5 * (1 - (1 - k) ** 3)), 0, Math.PI * 2)
    ctx.lineWidth = tamanho * 0.16 * (1 - k)
    ctx.strokeStyle = cores.branco
    ctx.stroke()
    ctx.restore()
}

/** Bits thrown from a point `tau` seconds ago: dust, water, splinters. They go out in a fan and fall. */
export function estilhacos(ctx: Pincel, [x, y]: Ponto, tau: number, o: { n: number; forca: number; angulo?: number; abertura?: number; tamanho: number; dura?: number; peso?: number; semente?: number; cor?: string; forma?: 'gota' | 'caco' | 'quadrado' }) {
    const { n, forca, angulo = -90, abertura = 150, tamanho, dura = 0.9, peso = 260, semente = 1, cor = cores.branco, forma = 'gota' } = o
    if (tau <= 0 || tau > dura) return
    ctx.save()
    ctx.fillStyle = cor
    for (let i = 0; i < n; i++) {
        const [a, b, c] = [acaso(i + semente * 31), acaso(i * 3 + semente * 57), acaso(i * 7 + semente * 13)]
        const dir = (angulo + (a - 0.5) * abertura) * rad
        const v = forca * (0.35 + 0.65 * b)
        const px = x + Math.cos(dir) * v * tau
        const py = y + Math.sin(dir) * v * tau + (peso * tau * tau) / 2
        if (py > 1) continue
        const r = tamanho * (0.4 + 0.6 * c) * (1 - (tau / dura) ** 2)
        ctx.globalAlpha = 1 - (tau / dura) ** 3
        ctx.save()
        ctx.translate(px, py)
        if (forma === 'gota') {
            const vy = Math.sin(dir) * v + peso * tau
            ctx.rotate(Math.atan2(vy, Math.cos(dir) * v))
            ctx.beginPath()
            ctx.ellipse(0, 0, r * 1.5, r * 0.8, 0, 0, Math.PI * 2)
            ctx.fill()
        } else {
            ctx.rotate(tau * 9 * (a - 0.5) * 4 + b * 6)
            ctx.beginPath()
            if (forma === 'quadrado') ctx.rect(-r, -r, r * 2, r * 2)
            else { ctx.moveTo(-r, -r * 0.6); ctx.lineTo(r * 1.2, -r * 0.2); ctx.lineTo(-r * 0.2, r) }
            ctx.fill()
        }
        ctx.restore()
    }
    ctx.restore()
}

/** Dust raised by a foot or a fall, that spreads along the floor. */
export function poeira(ctx: Pincel, [x, y]: Ponto, tau: number, tamanho: number, lado = 0, semente = 1) {
    if (tau <= 0 || tau > 0.7) return
    const k = tau / 0.7
    const sai = 1 - (1 - k) ** 3
    ctx.save()
    ctx.fillStyle = cores.branco
    for (let i = 0; i < 9; i++) {
        const a = acaso(i + semente * 17)
        const dir = lado ? lado * a : (i % 2 ? 1 : -1) * (0.35 + 0.65 * a)
        const r = tamanho * (0.22 + 0.3 * acaso(i * 5 + semente)) * (0.5 + sai) * (1 - k * k)
        ctx.globalAlpha = (1 - k) * 0.85
        ctx.beginPath()
        ctx.arc(x + dir * tamanho * 2.6 * sai, y - r * 0.6 - tamanho * 0.7 * a * sai, r, 0, Math.PI * 2)
        ctx.fill()
    }
    ctx.restore()
}

/** Speed lines behind the Ursão, in the direction of `angulo`. `forca` 0 to 1. */
export function velocidade(ctx: Pincel, centro: Ponto, t: number, angulo: number, forca: number, cor: string = cores.branco) {
    if (forca <= 0.01) return
    ctx.save()
    ctx.translate(centro[0], centro[1])
    ctx.rotate(angulo * rad)
    ctx.fillStyle = cor
    for (let i = 0; i < 22; i++) {
        const y = (acaso(i * 2.7) - 0.5) * 190
        const c = 26 + 60 * acaso(i * 5.1)
        const x = 150 - ((acaso(i * 9.3) * 300 + t * (420 + 300 * acaso(i))) % 300)
        const e = 0.5 + 1.1 * acaso(i * 3.3)
        ctx.globalAlpha = forca * (0.25 + 0.5 * acaso(i * 1.9))
        ctx.beginPath()
        ctx.moveTo(x - c / 2, y)
        ctx.lineTo(x, y - e)
        ctx.lineTo(x + c / 2, y)
        ctx.lineTo(x, y + e)
        ctx.fill()
    }
    ctx.restore()
}

/** Lines that close in on a point, for the moment everything stops. */
export function foco(ctx: Pincel, [x, y]: Ponto, t: number, forca: number, livre = 62) {
    if (forca <= 0.01) return
    ctx.save()
    ctx.translate(x, y)
    ctx.fillStyle = cores.escuro
    ctx.globalAlpha = forca
    const quadro = Math.floor(t * 12)
    for (let i = 0; i < 40; i++) {
        const a = ((i + acaso(i + quadro)) / 40) * Math.PI * 2
        const r = livre * (0.95 + 0.5 * acaso(i * 3 + quadro))
        const e = 0.012 + 0.03 * acaso(i * 7)
        ctx.beginPath()
        ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r)
        ctx.lineTo(Math.cos(a - e) * 260, Math.sin(a - e) * 260)
        ctx.lineTo(Math.cos(a + e) * 260, Math.sin(a + e) * 260)
        ctx.fill()
    }
    ctx.restore()
}

/** Shadow on the floor, smaller the higher the body is. */
export function sombraNoChao(ctx: Pincel, x: number, altura: number, largura = 24) {
    const k = limitar(1 - altura / 150, 0.25, 1)
    ctx.save()
    ctx.globalAlpha = 0.55 * k
    ctx.fillStyle = cores.preto
    ctx.beginPath()
    ctx.ellipse(x, 2.4, largura * k, 3.4 * k, 0, 0, Math.PI * 2)
    ctx.fill()
    ctx.restore()
}

export function traco(ctx: Pincel, d: string | Path2D, largura: number, cor: string = cores.branco) {
    ctx.lineWidth = largura
    ctx.strokeStyle = cor
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'
    ctx.stroke(typeof d === 'string' ? new Path2D(d) : d)
}

export function chapa(ctx: Pincel, d: string | Path2D, cor: string, contorno = 0) {
    const forma = typeof d === 'string' ? new Path2D(d) : d
    if (contorno) traco(ctx, forma, contorno, cores.preto)
    ctx.fillStyle = cor
    ctx.fill(forma)
}

/* ------------------------------------------------------------------ Court */

/** Height of the eyes: what is at it is level, whatever its distance. */
const OLHO = 134

/** A point of the court: `x` along it, `y` up, `z` to whoever looks. `lado`: the side the court goes away to. */
export const naQuadra = (x: number, y: number, z: number, lado = 1): Ponto => [x + lado * z * 0.42, y + z * 0.15 * (1 + y / OLHO)]

/** Where the floor ends, behind the Ursão. */
const FUNDO = -14

/** The floor, to the bottom of the card, with its line of light at the back. */
export function chao(ctx: Pincel, cor: string = cores.escuro, linha: string = cores.branco) {
    ctx.fillStyle = cor
    ctx.fillRect(-1200, FUNDO, 2400, 400)
    ctx.fillStyle = linha
    ctx.fillRect(-1200, FUNDO - 0.7, 2400, 1.4)
}

/** Grass, in the reds of the floor of the other scenes. */
export const grama = { clara: '#d83a3a', faixa: '#940000', corte: '#780000', sombra: '#4a0000' } as const

/** Bands cut by the mower, in the direction of the goal line, wider as they come closer. */
const FAIXAS = [-22, -13, -2, 13, 33, 59, 92, 134, 190]
/** The blades: `chao` covers the floor, in rows that get taller as they come closer; `borda` closes the back of it; `frente` stands before the feet. */
let folhas: { claras: Path2D; escuras: Path2D; borda: Path2D; frente: Path2D; frenteEscura: Path2D } | undefined
function plantar() {
    const novas = { claras: new Path2D(), escuras: new Path2D(), borda: new Path2D(), frente: new Path2D(), frenteEscura: new Path2D() }
    const folha = (d: Path2D, x: number, y: number, alto: number, n: number) => {
        const vira = (acaso(n) - 0.5) * alto * 1.1
        const k = alto * (0.65 + 0.5 * acaso(n + 0.3))
        d.moveTo(x, y)
        d.quadraticCurveTo(x + vira * 0.2, y - k * 0.6, x + vira, y - k)
    }
    let n = 0
    for (let y = FUNDO + 3, alto = 3.4; y < 150; y += alto * 1.05, alto *= 1.13) {
        for (let x = -300; x < 300; x += alto * 0.95) folha(n % 3 ? novas.escuras : novas.claras, x + (acaso(n + 0.7) - 0.5) * alto, y + (acaso(n + 0.1) - 0.5) * alto * 0.8, alto, n++)
    }
    for (let x = -340; x < 340; x += 2.1) folha(novas.borda, x, FUNDO + 1.5, 6.5, n++)
    for (let x = -300; x < 300; x += 2.6) folha(n % 2 ? novas.frente : novas.frenteEscura, x, 5 + 2 * acaso(n), 8.5, n++)
    return novas
}

/** The floor of a pitch: thick grass to the bottom of the card, cut in bands that go to `lado` as they come closer. */
export function gramado(ctx: Pincel, largo: number, lado = 1) {
    folhas ??= plantar()
    ctx.save()
    traco(ctx, folhas.borda, 1.5, grama.faixa)
    ctx.beginPath()
    ctx.rect(-1200, FUNDO, 2400, 400)
    ctx.clip()
    ctx.fillStyle = grama.faixa
    ctx.fillRect(-1200, FUNDO, 2400, 400)
    ctx.fillStyle = grama.corte
    const inclina = (lado * DESCE) / largo
    for (let i = 0; i < FAIXAS.length - 1; i += 2) {
        const [a, b] = [FAIXAS[i], FAIXAS[i + 1]]
        ctx.beginPath()
        ctx.moveTo(-400, a - 400 * inclina)
        ctx.lineTo(400, a + 400 * inclina)
        ctx.lineTo(400, b + 400 * inclina)
        ctx.lineTo(-400, b - 400 * inclina)
        ctx.fill()
    }
    ctx.lineCap = 'butt'
    traco(ctx, folhas.escuras, 1.1, grama.sombra)
    traco(ctx, folhas.claras, 1.2, grama.clara)
    ctx.restore()
}

/** The blades in front of the feet and of the ball, from `de` to `ate`: they stand in the grass, not on it. */
export function gramaNaFrente(ctx: Pincel, de: number, ate: number) {
    if (!folhas) return
    ctx.save()
    ctx.beginPath()
    ctx.rect(de, -6, ate - de, 20)
    ctx.clip()
    traco(ctx, folhas.frenteEscura, 1.5, grama.corte)
    traco(ctx, folhas.frente, 1.4, grama.clara)
    ctx.restore()
}

/** A line painted across the floor, at `x`. */
export const riscoNoChao = (x: number, lado = 1) => { const [a, b] = [naQuadra(x, 0, FUNDO / 0.15, lado), naQuadra(x, 0, 300, lado)]; return `M${a}L${b}` }

/** The painted line that a goal or a net stands on. */
export const linhaDeBase = (x: number, largo: number, lado = 1, desce = DESCE) => { const em = (y: number) => `${x + lado * largo * (0.5 + y / desce)} ${y}`; return `M${em(FUNDO)}L${em(60)}` }

/** A line through the points that `onde` gives from 0 to 1. */
function fio(d: Path2D, partes: number, onde: (k: number) => Ponto) {
    for (let i = 0; i <= partes; i++) {
        const p = onde(i / partes)
        if (i) d.lineTo(p[0], p[1])
        else d.moveTo(p[0], p[1])
    }
}

/** How much lower the near post of a goal or of a net stands than the far one. */
const DESCE = 14

export interface Gol {
    /** Where the far post is, and the side the goal goes to from it. */
    x: number
    lado: 1 | -1
    alto: number
    /** From a post to the other, as it is seen in the card. */
    largo: number
    /** Depth of the net on the floor; up at the bar it is a third of that. */
    fundo: number
}

/**
 * A whole goal: two upright posts, a level bar, and the net closed behind, at both sides and down to the floor. The ball goes after
 * it. `puxa`: how far the ball pushes the back of the net, at the height `y`.
 */
export function gol(ctx: Pincel, { x, lado, alto, largo, fundo }: Gol, puxa = 0, y = -alto * 0.6) {
    /** `k`: from the far post (0) to the near one (1). `v`: from the bar (0) to the floor (1). `d`: from the goal line (0) to the back of the net (1). */
    const em = (k: number, v: number, d = 0): Ponto => {
        const cai = -alto * (1 - v)
        const empurra = puxa * d * Math.exp(-(((cai - y) / 34) ** 2) - ((k - 0.5) / 0.3) ** 2)
        return [x + lado * (largo * k + d * fundo * (0.34 + 0.66 * v ** 1.4) + empurra), cai + ((k - 0.5) * DESCE - 5 * d) * v]
    }
    const [malha, ferro, trave] = [new Path2D(), new Path2D(), new Path2D()]
    const [alturas, lados] = [Math.round(alto / 10), Math.round(largo / 10)]
    for (let i = 1; i < alturas; i++) fio(malha, 14, (k) => em(k, i / alturas, 1))
    for (let i = 1; i < lados; i++) fio(malha, 12, (v) => em(i / lados, v, 1))
    for (const k of [0, 1]) {
        for (let i = 1; i < alturas; i++) fio(malha, 1, (d) => em(k, i / alturas, d))
        for (const d of [1 / 3, 2 / 3]) fio(malha, 8, (v) => em(k, v, d))
        fio(ferro, 1, (d) => em(k, 0, d))
        fio(ferro, 12, (v) => em(k, v, 1))
        fio(ferro, 1, (d) => em(k, 1, d))
    }
    fio(ferro, 1, (k) => em(k, 1, 1))
    for (const [k, v] of [[0, 1], [0, 0], [1, 0], [1, 1]]) { const p = em(k, v); if (k || !v) trave.lineTo(p[0], p[1]); else trave.moveTo(p[0], p[1]) }
    traco(ctx, malha, 0.8, 'rgb(255 255 255 / 0.55)')
    traco(ctx, ferro, 1.6, 'rgb(255 255 255 / 0.9)')
    traco(ctx, trave, 8.4, cores.preto)
    traco(ctx, trave, 5)
}

/** How much a net is pushed, `tau` seconds after the ball. */
export const puxarRede = (tau: number, forca = 22) => (tau < 0 ? 0 : Math.sin(Math.min(tau, 0.7) * 8) * forca * Math.exp(-tau * 3))

/**
 * A whole net across the court, with its two upright posts, the far one at `x`. `topo` and `base`: height of its two edges;
 * `largo`: from a post to the other, as it is seen in the card; `cede`: how much lower it is in the middle; `treme`: how far it shakes.
 */
export function rede(ctx: Pincel, x: number, { topo, base, largo, desce = DESCE, cede = 0, treme = 0 }: { topo: number; base: number; largo: number; desce?: number; cede?: number; treme?: number }) {
    const em = (k: number, alto: number): Ponto => [x + largo * k, -alto + (k - 0.5) * desce * (1 - alto / OLHO)]
    const pano = (k: number, v: number): Ponto => {
        const alto = topo - cede * (1 - (2 * k - 1) ** 2)
        const p = em(k, alto + (base - alto) * v)
        return [p[0] + treme * Math.sin(k * Math.PI) * (0.4 + v), p[1]]
    }
    const malha = new Path2D()
    const [linhas, colunas] = [Math.round((topo - base) / 9), Math.round(largo / 9)]
    for (let i = 1; i < linhas; i++) fio(malha, 12, (k) => pano(k, i / linhas))
    for (let i = 1; i < colunas; i++) fio(malha, 4, (v) => pano(i / colunas, v))
    traco(ctx, malha, 0.8, 'rgb(255 255 255 / 0.65)')
    const [faixa, barra] = [new Path2D(), new Path2D()]
    fio(faixa, 12, (k) => pano(k, 0))
    fio(barra, 12, (k) => pano(k, 1))
    traco(ctx, barra, 2.2)
    traco(ctx, faixa, 7, cores.preto)
    traco(ctx, faixa, 4)
    for (const k of [0, 1]) {
        const poste = `M${em(k, 0)}L${em(k, topo + 2)}`
        traco(ctx, poste, 8.4, cores.preto)
        traco(ctx, poste, 5)
    }
}

/* ------------------------------------------------------------------ Scene */

export interface Cena {
    /** Seconds from the start to the cut. */
    dura: number
    /** The moment it stands still at, when nobody is on the card: the best one. */
    capa: number
    /** What the camera looks at, and how close. */
    camera: (t: number) => { em: Ponto; perto: number }
    /** Width that has to be whole in a narrow card, as a goal and who shoots at it: the scene gets smaller for it. */
    largo?: number
    /** The floor is a pitch: the shade under the name of the sport is lighter, for the grass to be seen. */
    gramado?: boolean
    /** Moments that shake the camera: [when, how much]. */
    tremores?: [t: number, forca: number][]
    desenhar: (ctx: Pincel, t: number) => void
}

/** Wide sweep that hides the cut between the end of a scene and its start, in seconds. */
const CORTE = 0.3

function quadro(ctx: Pincel, cena: Cena, t: number, w: number, h: number) {
    const { em, perto } = cena.camera(t)
    // The name of the sport is over the bottom of the card: the drawing stays above it.
    const escala = Math.min(cena.largo ? w / cena.largo : (w / 180) * perto, ((h * 0.72) / 128) * perto)
    let [dx, dy] = [0, 0]
    for (const [quando, forca] of cena.tremores ?? []) {
        const tau = t - quando
        if (tau < 0 || tau > 0.6) continue
        const k = forca * Math.exp(-tau * 9)
        dx += Math.sin(tau * 95) * k
        dy += Math.cos(tau * 120) * k
    }
    ctx.save()
    ctx.translate(w / 2 + dx * escala, h * (w > h ? 0.35 : 0.315) + dy * escala)
    ctx.scale(escala, escala)
    ctx.translate(-em[0], -em[1])
    cena.desenhar(ctx, t)
    ctx.restore()
}

/** Draws a scene at the second `t`, on a canvas of `w` x `h`. The last instants of it are swept away by its own start. */
export function pintar(ctx: Pincel, cena: Cena, t: number, w: number, h: number) {
    ctx.clearRect(0, 0, w, h)
    const k = (t - (cena.dura - CORTE)) / CORTE
    if (k <= 0) return quadro(ctx, cena, t, w, h)
    const inclina = h * 0.35
    const x = -inclina + (w + inclina * 2 + w * 0.22) * k * k * (3 - 2 * k)
    const faixa = (de: number, ate: number) => {
        ctx.beginPath()
        ctx.moveTo(de + inclina / 2, 0)
        ctx.lineTo(ate + inclina / 2, 0)
        ctx.lineTo(ate - inclina / 2, h)
        ctx.lineTo(de - inclina / 2, h)
        ctx.closePath()
    }
    ctx.save()
    faixa(x, w * 3)
    ctx.clip()
    quadro(ctx, cena, t, w, h)
    ctx.restore()
    ctx.save()
    faixa(-w * 2, x - w * 0.18)
    ctx.clip()
    quadro(ctx, cena, 0, w, h)
    ctx.restore()
    ctx.fillStyle = cores.branco
    faixa(x - w * 0.18, x - w * 0.05)
    ctx.fill()
    ctx.fillStyle = cores.preto
    faixa(x - w * 0.05, x)
    ctx.fill()
}
