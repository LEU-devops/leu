/*
 * The sounds of the table, made here with numbers. Each one is a wave of TAXA points per second, between -1 and 1. How loud each one
 * is heard is in sons.ts. Only the stands are a recording (torcida.mp3): people do not sound like numbers.
 */

export const TAXA = 24000

const { exp, max, min, PI, random, sin } = Math
const entre = (a: number, b: number) => a + random() * (b - a)
const pontos = (s: number) => Math.round(s * TAXA)

/** Noise without what is below `grave` and above `agudo`, in Hz. */
function chiado(s: number, grave: number, agudo: number): Float32Array {
    const onda = new Float32Array(pontos(s))
    const [kg, ka] = [grave, agudo].map((hz) => 1 - exp((-2 * PI * hz) / TAXA))
    let [a1, a2, g1, g2] = [0, 0, 0, 0]
    for (let i = 0; i < onda.length; i++) {
        a1 += ka * (random() * 2 - 1 - a1)
        a2 += ka * (a1 - a2)
        g1 += kg * (a2 - g1)
        g2 += kg * (a2 - g1 - g2)
        onda[i] = a2 - g1 - g2
    }
    return ajustar(onda, 0)
}

/** What rings near `hz`, as the mouth does with the voice. The bigger the `q`, the closer to it. */
function ressoar(onda: Float32Array, hz: number, q: number): Float32Array {
    const w = (2 * PI * hz) / TAXA
    const alfa = sin(w) / (2 * q)
    const [b, a1, a2] = [alfa / (1 + alfa), (-2 * Math.cos(w)) / (1 + alfa), (1 - alfa) / (1 + alfa)]
    let [x1, x2, y1, y2] = [0, 0, 0, 0]
    const sai = new Float32Array(onda.length)
    for (let i = 0; i < onda.length; i++) {
        const x = onda[i]
        const y = b * (x - x2) - a1 * y1 - a2 * y2
        x2 = x1
        x1 = x
        y2 = y1
        y1 = y
        sai[i] = y
    }
    return sai
}

/** Up to 1, and down to silence in the last `solta` seconds. */
function ajustar(onda: Float32Array, solta = 0.012): Float32Array {
    let maior = 1e-6
    for (let i = 0; i < onda.length; i++) maior = max(maior, Math.abs(onda[i]))
    const fim = pontos(solta)
    for (let i = 0; i < onda.length; i++) onda[i] *= (fim ? min(1, (onda.length - 1 - i) / fim) : 1) / maior
    return onda
}

const somar = (s: number, f: (t: number, i: number) => number) => ajustar(new Float32Array(pontos(s)).map((_, i) => f(i / TAXA, i)))

/** Something hard that was hit: each part of it rings at its pitch and dies at its pace, over the snap of the touch, with nothing above `brilho`. */
function bater(s: number, partes: readonly (readonly [hz: number, forca: number, dura: number])[], estalo: number, brilho: number): Float32Array {
    const ruido = chiado(s, 250, brilho)
    return somar(s, (t, i) => partes.reduce((soma, [hz, forca, dura]) => soma + forca * sin(2 * PI * hz * t) * exp(-t / dura), ruido[i] * estalo * exp(-t / 0.004)))
}

/** Noise that never ends: the last part of it turns into the first one. */
function laco(s: number, grave: number, agudo: number, onda: (t: number) => number = () => 1): Float32Array {
    const emenda = pontos(0.2)
    const ruido = chiado(s + 0.2, grave, agudo)
    const n = pontos(s)
    return ajustar(new Float32Array(n).map((_, i) => {
        const k = min(1, i / emenda)
        return (ruido[i] * Math.sqrt(k) + (i < emenda ? ruido[n + i] * Math.sqrt(1 - k) : 0)) * onda(i / TAXA)
    }), 0)
}

/** A pitch that goes from `de` to `ate`, in Hz, and gets there in about three times `em`: the angle at `t`. */
const descer = (de: number, ate: number, em: number) => (t: number) => 2 * PI * (ate * t + (de - ate) * em * (1 - exp(-t / em)))

/** The hands of the stands: many, each one with its own sound, less and less. */
function palmas(): Float32Array {
    const s = 5
    const onda = new Float32Array(pontos(s))
    const maos = [950, 1300, 1750, 2300].map((hz) => ressoar(chiado(0.05, 300, 7000), hz, 1.4))
    for (let i = 0; i < 900; i++) {
        const em = pontos((s - 0.1) * random() ** 1.5)
        const [mao, forca] = [maos[i % maos.length], entre(0.25, 1)]
        for (let j = 0; j < mao.length && em + j < onda.length; j++) onda[em + j] += mao[j] * forca * exp(-j / 130)
    }
    return ajustar(onda, 0.5)
}

/** The whistle of the referee, once for each `[when, how long]`: two pitches that fight, and the little ball inside that makes them tremble. */
function apitar(sopros: readonly (readonly [em: number, dura: number])[]): Float32Array {
    const [em, dura] = sopros[sopros.length - 1]
    const s = em + dura + 0.08
    const sopro = chiado(s, 1800, 5000)
    return somar(s, (t, i) => {
        const [de, ate] = sopros.findLast(([quando]) => t >= quando) ?? sopros[0]
        const k = t - de
        const bolinha = sin(2 * PI * 36 * k)
        const forca = (1 - exp(-k / 0.012)) * (k < ate ? 1 : exp(-(k - ate) / 0.02))
        return forca * (0.68 + 0.32 * bolinha) * (sin(2 * PI * 2480 * k + 0.9 * bolinha) + 0.7 * sin(2 * PI * 2655 * k + 0.9 * bolinha) + 0.24 * sopro[i])
    })
}

/* The drums of the university teams, a small bateria of samba. */

/** One stroke of each. The deep ones are not clean pitches: the small speakers of phones would not play them. */
const surdo = (hz: number) => {
    const [tom, couro] = [descer(hz * 1.7, hz, 0.018), chiado(0.6, 60, 1400)]
    return somar(0.6, (t, i) => Math.tanh(2.4 * sin(tom(t)) * exp(-t / 0.17)) + 0.4 * sin(2 * PI * hz * 2.3 * t) * exp(-t / 0.07) + 0.8 * couro[i] * exp(-t / 0.012))
}
const caixa = () => {
    const esteira = chiado(0.22, 1500, 9500)
    return somar(0.22, (t, i) => 0.6 * sin(2 * PI * 192 * t) * exp(-t / 0.035) + 0.35 * sin(2 * PI * 336 * t) * exp(-t / 0.025) + esteira[i] * exp(-t / 0.05))
}
const tamborim = () => bater(0.12, [[640, 1, 0.024], [1240, 0.5, 0.014], [2090, 0.3, 0.008]], 1.2, 9000)
const agogo = (hz: number) => bater(0.4, [[hz, 1, 0.09], [hz * 1.52, 0.55, 0.06], [hz * 2.44, 0.4, 0.045], [hz * 3.9, 0.2, 0.02]], 0.4, 9000)
const chocalho = () => {
    const contas = chiado(0.09, 4500, 11000)
    return somar(0.09, (t, i) => contas[i] * (1 - exp(-t / 0.006)) * exp(-t / 0.022))
}
const prato = () => {
    const metal = chiado(1.4, 3500, 11000)
    return somar(1.4, (t, i) => metal[i] * (0.75 * exp(-t / 0.35) + 0.25 * exp(-t / 0.03)))
}

/** A sixteenth, at 132 beats a minute, and how much each one of the four comes before its time: that is what swings. */
const SEMICOLCHEIA = 60 / 132 / 4
const BALANCO = [0, 0.004, 0.007, 0.013] as const
const FORCAS: Record<string, number> = { X: 1, x: 0.65, o: 0.32 }

/** Each line is an instrument, how loud it is and its strokes, one letter for each sixteenth: strong X, x, o, or nothing. */
function compor(sobra: number, linhas: readonly (readonly [golpe: Float32Array, volume: number, golpes: string])[]): Float32Array {
    const onda = new Float32Array(pontos(linhas[0][2].length * SEMICOLCHEIA + sobra))
    for (const [golpe, volume, golpes] of linhas) {
        for (let p = 0; p < golpes.length; p++) {
            // Hands, and not a machine: never exactly in time or with the same strength.
            const forca = (FORCAS[golpes[p]] ?? 0) * volume * entre(0.86, 1)
            const em = max(0, pontos(p * SEMICOLCHEIA - BALANCO[p % 4] + entre(-0.003, 0.003)))
            if (forca) for (let j = 0; j < golpe.length && em + j < onda.length; j++) onda[em + j] += golpe[j] * forca
        }
    }
    return ajustar(ginasio(onda), 0.35)
}

/** The echo of a gym: the sound comes back from four walls, each time weaker and darker. */
function ginasio(onda: Float32Array): Float32Array {
    const eco = new Float32Array(onda.length)
    for (const volta of [0.0297, 0.0371, 0.0411, 0.0437]) {
        const caminho = new Float32Array(pontos(volta))
        let escuro = 0
        for (let i = 0; i < onda.length; i++) {
            const k = i % caminho.length
            const chega = caminho[k]
            escuro += 0.55 * (chega - escuro)
            caminho[k] = onda[i] + escuro * 0.8
            eco[i] += chega
        }
    }
    return onda.map((v, i) => v + eco[i] * 0.085)
}

/** Everybody together in the same strokes: the goal, and the end of the party. */
const JUNTOS = 'X..X..X...X.X...'
const NADA = '................'

/** The goal: one call of the whole bateria. */
const batida = () => compor(0.7, [
    [surdo(64), 1, JUNTOS],
    [caixa(), 0.55, 'XooXooXoooXoX...'],
    [tamborim(), 0.3, JUNTOS],
    [agogo(880), 0.22, JUNTOS],
    [prato(), 0.34, 'X...........X...'],
])

/** The end of the match: two bars of samba, and the call of the goal to finish. */
const bateria = () => compor(1.1, [
    [surdo(58), 1, '....X.......X...'.repeat(2) + JUNTOS],
    [surdo(82), 0.75, 'X.......X.....x.X.......X...x.x.' + JUNTOS],
    [caixa(), 0.5, 'XooXooXooXooXoXo'.repeat(2) + 'XooXooXoooXoX...'],
    [tamborim(), 0.3, 'X.X.XX.X.X.XX.X.'.repeat(2) + JUNTOS],
    [agogo(880), 0.24, 'X.X...X...X.X...'.repeat(2) + JUNTOS],
    [agogo(660), 0.24, '....XX..X.....X.'.repeat(2) + NADA],
    [chocalho(), 0.24, 'XoxoXoxoXoxoXoxo'.repeat(2) + NADA],
    [prato(), 0.36, 'X...............' + NADA + 'X...........X...'],
])

export const ondas = {
    /** The finger lets the button go: it leaves the cloth of the table. */
    peteleco: () => {
        const tom = descer(520, 170, 0.012)
        const ruido = chiado(0.12, 900, 5200)
        return somar(0.12, (t, i) => sin(tom(t)) * exp(-t / 0.022) + ruido[i] * 0.75 * exp(-t / 0.007))
    },
    /** A button and the ball, which is hollow: low and short. */
    toque: () => bater(0.16, [[540, 1, 0.026], [1130, 0.55, 0.014], [1890, 0.28, 0.008], [210, 0.5, 0.03]], 0.7, 4200),
    /** Two buttons, of acrylic: a dry clack. */
    botoes: () => bater(0.18, [[1720, 1, 0.022], [2870, 0.7, 0.015], [4350, 0.4, 0.009], [760, 0.45, 0.02]], 0.9, 8000),
    /** The wooden edge of the table. */
    borda: () => bater(0.26, [[172, 1, 0.055], [318, 0.7, 0.036], [547, 0.4, 0.02], [905, 0.2, 0.012]], 0.45, 1800),
    /** The post, a bar of metal: it goes on ringing. */
    trave: () => bater(1.1, [[823, 1, 0.26], [2268, 0.6, 0.15], [4446, 0.28, 0.07], [831, 0.5, 0.3]], 0.6, 7000),
    /** The ball dies in the net. */
    rede: () => {
        const [claro, escuro] = [chiado(0.5, 1800, 6500), chiado(0.5, 300, 1500)]
        const fundo = descer(170, 80, 0.03)
        return somar(0.5, (t, i) => (claro[i] * exp(-t / 0.05) + escuro[i] * 0.9 * exp(-t / 0.13)) * (1 - exp(-t / 0.006)) + 0.8 * sin(fundo(t)) * exp(-t / 0.06))
    },
    palmas,
    batida,
    bateria,
    /** The match begins, and ends. */
    apito: () => apitar([[0, 0.34]]),
    apitoFinal: () => apitar([[0, 0.14], [0.21, 0.14], [0.42, 0.4]]),
    /** The last instant before the goal that ends the match: a heart, and the air that comes in. */
    tensao: () => {
        const ar = chiado(1.5, 300, 1300)
        // Not a clean pitch: so low, the small speakers of phones would not play it.
        const batida = descer(125, 58, 0.03)
        const tum = (t: number, forca: number) => (t < 0 ? 0 : forca * Math.tanh(2.6 * sin(batida(t)) * exp(-t / 0.05)))
        return somar(1.5, (t, i) => tum(t - 0.03, 1) + tum(t - 0.24, 0.75) + tum(t - 0.68, 1) + tum(t - 0.89, 0.8) + 0.22 * ar[i] * min(1, t / 1.15) ** 2.5)
    },
    /** The champion falls in the centre circle. */
    queda: () => {
        const tom = descer(135, 38, 0.07)
        const po = chiado(1.3, 60, 700)
        return somar(1.3, (t, i) => Math.tanh(3 * sin(tom(t)) * exp(-t / 0.3)) + 0.5 * po[i] * exp(-t / 0.13))
    },
    /** A rocket opens: the blow, and the sparks that come down. */
    fogos: () => {
        const tom = descer(150, 55, 0.04)
        const [ar, faisca] = [chiado(1.2, 120, 2200), chiado(1.2, 2500, 9000)]
        let brilho = 0
        return somar(1.2, (t, i) => {
            brilho = random() < 0.012 * exp(-t / 0.35) ? entre(0.3, 1) : brilho * 0.985
            return 0.8 * sin(tom(t)) * exp(-t / 0.09) + 0.8 * ar[i] * exp(-t / 0.1) + (t > 0.08 ? 0.5 * faisca[i] * brilho : 0)
        })
    },
    /** The confetti leaves the corners. */
    confete: () => {
        const tom = descer(420, 120, 0.02)
        const ar = chiado(0.4, 600, 4500)
        return somar(0.4, (t, i) => sin(tom(t)) * exp(-t / 0.03) + 0.6 * ar[i] * exp(-t / 0.07))
    },
    /** While they move, over and over: the ball rolls and the buttons slide. Faster, higher (sons.ts). */
    rolar: () => laco(1.5, 70, 520, (t) => 1 + 0.45 * sin(2 * PI * 14 * t)),
    deslizar: () => laco(1.5, 900, 3200),
} satisfies Record<string, () => Float32Array>

export type Feito = keyof typeof ondas
/** `torcida`: the recording. */
export type Som = Feito | 'torcida'
