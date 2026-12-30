import { dedos, palma, tela } from '../../../../components/site/patada/desenhoDaPata'

/**
 * The party of who wins (mesa.ts), from the fall of the champion on: rockets that go up with the trail of the ball and open as the
 * paw of the LEU, in strokes like the lines of the court, or as the strokes of a goal; and confetti of ribbons, rings of buttons and
 * little paws. Red, white and the colour of the atlética that won, which is the text colour of the canvas. It ends by itself.
 */

type Lugar = readonly [x: number, y: number]
type Tinta = 'vermelho' | 'branco' | 'atletica'
interface Foguete { t: number; x: number; y: number; abre: 'pata' | 'riscos'; tinta: Tinta }

/** When each one leaves, in seconds after the fall, and where it opens, in parts of the canvas: beside the champion or, on the court standing up, above and below. */
const deitada: readonly Foguete[] = [
    { t: 0, x: 0.16, y: 0.36, abre: 'pata', tinta: 'branco' },
    { t: 0.22, x: 0.84, y: 0.33, abre: 'pata', tinta: 'vermelho' },
    { t: 0.95, x: 0.3, y: 0.2, abre: 'riscos', tinta: 'atletica' },
    { t: 1.15, x: 0.71, y: 0.19, abre: 'riscos', tinta: 'branco' },
    { t: 1.75, x: 0.9, y: 0.5, abre: 'pata', tinta: 'atletica' },
    { t: 2, x: 0.09, y: 0.52, abre: 'riscos', tinta: 'vermelho' },
    { t: 2.65, x: 0.22, y: 0.3, abre: 'pata', tinta: 'vermelho' },
    { t: 2.85, x: 0.78, y: 0.28, abre: 'pata', tinta: 'branco' },
    { t: 3.3, x: 0.08, y: 0.24, abre: 'riscos', tinta: 'atletica' },
    { t: 3.4, x: 0.92, y: 0.22, abre: 'riscos', tinta: 'vermelho' },
]
const emPe: readonly Foguete[] = [
    { t: 0, x: 0.27, y: 0.2, abre: 'pata', tinta: 'branco' },
    { t: 0.22, x: 0.74, y: 0.17, abre: 'pata', tinta: 'vermelho' },
    { t: 0.95, x: 0.5, y: 0.14, abre: 'riscos', tinta: 'atletica' },
    { t: 1.15, x: 0.2, y: 0.72, abre: 'riscos', tinta: 'branco' },
    { t: 1.75, x: 0.72, y: 0.76, abre: 'pata', tinta: 'atletica' },
    { t: 2, x: 0.18, y: 0.3, abre: 'riscos', tinta: 'vermelho' },
    { t: 2.65, x: 0.3, y: 0.78, abre: 'pata', tinta: 'vermelho' },
    { t: 2.85, x: 0.7, y: 0.2, abre: 'pata', tinta: 'branco' },
    { t: 3.3, x: 0.24, y: 0.16, abre: 'riscos', tinta: 'atletica' },
    { t: 3.4, x: 0.8, y: 0.72, abre: 'riscos', tinta: 'vermelho' },
]
/** The two cannons, from the corners below: when, and how many pieces each. */
const CANHOES = [[0.42, 44], [2.2, 26]] as const
/** How much the air holds the paper: how far a piece goes is its speed divided by this. */
const AR = 3.4

const SOBE = 0.55
/** The paw: it opens, stays to be seen and falls apart. The strokes only cross. In seconds. */
const PATA = { abre: 0.42, fica: 1, fim: 1.75 }
const RISCOS = 0.8

const limitar = (v: number) => Math.min(1, Math.max(0, v))
const freando = (k: number) => 1 - (1 - limitar(k)) ** 3
const entre = (a: number, b: number) => a + Math.random() * (b - a)

const contornos = [...palma, ...dedos.flatMap(({ garra, dedo }) => [dedo, garra])]

/** The outline of the paw in short strokes: the middle of each one, from the middle of the paw and in parts of its height, and its angle. */
let tracosDaPata: { x: number; y: number; angulo: number }[] | undefined
function tracar() {
    return contornos.flatMap((d) => {
        // The curves are short: from the end of each one to the end of the next, the straight line is the outline.
        const numeros = d.match(/-?\d+/g)!.map(Number)
        const cantos = [[numeros[0], numeros[1]]]
        for (let i = 6; i < numeros.length; i += 6) cantos.push([numeros[i], numeros[i + 1]])
        const ate = [0]
        for (let i = 1; i < cantos.length; i++) ate.push(ate[i - 1] + Math.hypot(cantos[i][0] - cantos[i - 1][0], cantos[i][1] - cantos[i - 1][1]))
        const longo = ate[ate.length - 1]
        const quantos = Math.max(5, Math.round(longo / 62))
        return Array.from({ length: quantos }, (_, n) => {
            const s = ((n + 0.5) * longo) / quantos
            const i = ate.findIndex((v) => v >= s)
            const [[ax, ay], [bx, by]] = [cantos[i - 1], cantos[i]]
            const k = (s - ate[i - 1]) / (ate[i] - ate[i - 1])
            return { x: (ax + (bx - ax) * k - tela.largura / 2) / tela.altura, y: (ay + (by - ay) * k - tela.altura / 2) / tela.altura, angulo: Math.atan2(by - ay, bx - ax) }
        })
    })
}

interface Papel { x: number; y: number; vx: number; vy: number; idade: number; vida: number; gira: number; giro: number; vira: number; fase: number; tipo: 'fita' | 'aro' | 'pata'; tinta: Tinta }

/** Starts it on `quadro`. `aoSoar`: a rocket opened or the cannons fired, and where, from 0, the left, to 1. Returns how to stop it before the end. */
export function soltarFogos(quadro: HTMLCanvasElement, aoSoar: (som: 'fogos' | 'confete', x: number) => void): () => void {
    const g = quadro.getContext('2d')
    if (!g) return () => {}
    const estilo = getComputedStyle(quadro)
    const tintas: Record<Tinta, string> = { vermelho: estilo.getPropertyValue('--color-leu-red-vivo'), branco: estilo.getPropertyValue('--color-leu-paper'), atletica: estilo.color }
    const pataInteira = new Path2D(contornos.join(''))
    const pontos = (tracosDaPata ??= tracar())
    const [largo, alto] = [quadro.clientWidth, quadro.clientHeight]
    // More than two dots for each pixel cost a lot and nobody sees them in what moves.
    const nitidez = Math.min(2, window.devicePixelRatio)
    quadro.width = largo * nitidez
    quadro.height = alto * nitidez
    g.lineCap = 'round'
    g.lineJoin = 'round'

    const foguetes = largo > alto ? deitada : emPe
    /** The size of everything, from the size of the court. */
    const u = Math.min(1.25, Math.max(0.72, Math.min(largo / 900, alto / 560)))
    const papeis: Papel[] = []
    let tiros = 0
    let t = 0
    let antes = 0
    let pedido = 0

    function riscar(linhas: readonly (readonly [Lugar, Lugar])[], tinta: Tinta, grosso: number, alfa: number) {
        if (alfa <= 0) return
        g!.globalAlpha = alfa
        g!.strokeStyle = tintas[tinta]
        g!.lineWidth = grosso
        g!.beginPath()
        for (const [[ax, ay], [bx, by]] of linhas) {
            g!.moveTo(ax, ay)
            g!.lineTo(bx, by)
        }
        g!.stroke()
    }

    /** Up, from the bottom and a little from the outside, slower and slower, with the trail of the ball. */
    function subir({ x, y }: Foguete, k: number) {
        const em = (p: number): Lugar => [(x + (x < 0.5 ? -0.03 : 0.03) * (1 - p)) * largo, alto - (alto - y * alto) * freando(p)]
        const cabeca = em(k)
        for (let i = 6; i > 0; i--) riscar([[em(Math.max(0, k - 0.05 * i)), cabeca]], 'vermelho', (7 - i) * 0.95 * u, 0.3)
        riscar([[cabeca, cabeca]], 'branco', 5 * u, 1)
    }

    function abrirPata({ x, y, tinta }: Foguete, idade: number) {
        const altura = 186 * u
        const k = freando(idade / PATA.abre)
        const cai = Math.max(0, idade - PATA.fica)
        const alfa = 1 - limitar(cai / (PATA.fim - PATA.fica))
        // Out of the middle each stroke points away from it, and when it gets to its place it turns into the outline.
        const vira = limitar((idade / PATA.abre - 0.55) / 0.45)
        const longo = (4.5 + 9 * (1 - k)) * u
        riscar(pontos.map((p, i) => {
            const solto = cai * (0.55 + ((i * 37) % 17) / 20)
            const [cx, cy] = [x * largo + p.x * altura * k * (1 + solto * 0.35), y * alto + p.y * altura * k + solto * solto * 230 * u]
            const fora = Math.atan2(p.y, p.x)
            const a = cai > 0 ? p.angulo + solto * (i % 2 ? 2 : -2) : fora + (p.angulo - fora) * vira
            const [dx, dy] = [Math.cos(a) * longo, Math.sin(a) * longo]
            return [[cx - dx / 2, cy - dy / 2], [cx + dx / 2, cy + dy / 2]] as const
        }), tinta, 2.6 * u, alfa)
    }

    /** As the strokes of the goal (CenaDoPonto.tsx), one long and one short, and between them the rings of the buttons. */
    function abrirRiscos({ x, y, tinta }: Foguete, idade: number) {
        const k = idade / RISCOS
        const [cx, cy] = [x * largo, y * alto]
        const [de, ate] = [freando((k - 0.3) / 0.7), freando(k / 0.55)]
        const alfa = 1 - limitar((k - 0.75) / 0.25)
        riscar(Array.from({ length: 16 }, (_, i) => {
            const a = (i * Math.PI) / 8
            const longe = (i % 2 ? 58 : 92) * u
            const ponto = (r: number): Lugar => [cx + Math.cos(a) * (10 * u + longe * r), cy + Math.sin(a) * (10 * u + longe * r)]
            return [ponto(Math.min(de, ate - 0.02)), ponto(ate)] as const
        }), tinta, 3.2 * u, alfa)
        g!.globalAlpha = alfa
        g!.lineWidth = 2.2 * u
        for (let i = 0; i < 8; i++) {
            const a = ((i + 0.5) * Math.PI) / 4
            const longe = 112 * u * freando(k / 0.8)
            g!.beginPath()
            g!.arc(cx + Math.cos(a) * longe, cy + Math.sin(a) * longe + 26 * u * k * k, 4.2 * u, 0, Math.PI * 2)
            g!.stroke()
        }
    }

    function atirar(quantos: number) {
        for (const lado of [0, 1]) {
            aoSoar('confete', lado)
            for (let i = 0; i < quantos; i++) {
                // Most of them fall on their side, and some get to the middle.
                const longe = 0.03 + 0.5 * Math.random() ** 1.5
                papeis.push({
                    x: lado ? largo : 0, y: alto * 0.96, vx: longe * largo * AR * (lado ? -1 : 1), vy: -entre(0.4, 1.15) * alto * AR,
                    idade: 0, vida: entre(2.4, 3.6), gira: entre(0, 6.28), giro: entre(-4, 4), vira: entre(5, 10), fase: entre(0, 6.28),
                    tipo: i % 6 === 0 ? 'pata' : i % 3 === 0 ? 'aro' : 'fita', tinta: (['vermelho', 'branco', 'atletica', 'vermelho', 'branco'] as const)[i % 5],
                })
            }
        }
    }

    function cair(p: Papel, passou: number) {
        p.idade += passou
        p.gira += p.giro * passou
        // Paper stops soon in the air, and then comes down slowly from side to side.
        const ar = Math.exp(-AR * passou)
        p.vx = p.vx * ar + Math.cos(p.idade * 3 + p.fase) * 70 * passou
        p.vy = p.vy * ar + 420 * u * passou
        p.x += p.vx * passou
        p.y += p.vy * passou
        g!.save()
        g!.translate(p.x, p.y)
        g!.rotate(p.gira)
        g!.scale(p.tipo === 'pata' ? 1 : Math.cos(p.idade * p.vira + p.fase), 1)
        g!.globalAlpha = limitar((p.vida - p.idade) / 0.6)
        g!.fillStyle = g!.strokeStyle = tintas[p.tinta]
        if (p.tipo === 'fita') g!.fillRect(-3 * u, -7 * u, 6 * u, 14 * u)
        else if (p.tipo === 'aro') {
            g!.lineWidth = 2.6 * u
            g!.beginPath()
            g!.arc(0, 0, 5.4 * u, 0, Math.PI * 2)
            g!.stroke()
        } else {
            const escala = (21 * u) / tela.altura
            g!.scale(escala, escala)
            g!.translate(-tela.largura / 2, -tela.altura / 2)
            g!.fill(pataInteira)
        }
        g!.restore()
    }

    function rodar(agora: number) {
        const passou = antes ? Math.min(0.05, (agora - antes) / 1000) : 0
        antes = agora
        t += passou
        g!.setTransform(nitidez, 0, 0, nitidez, 0, 0)
        g!.clearRect(0, 0, largo, alto)
        let resta = false
        for (const f of foguetes) {
            const idade = t - f.t - SOBE
            const dura = f.abre === 'pata' ? PATA.fim : RISCOS
            if (idade < dura) resta = true
            if (idade >= 0 && idade < passou) aoSoar('fogos', f.x)
            if (t < f.t || idade >= dura) continue
            if (idade < 0) subir(f, 1 + idade / SOBE)
            else (f.abre === 'pata' ? abrirPata : abrirRiscos)(f, idade)
        }
        while (tiros < CANHOES.length && t >= CANHOES[tiros][0]) atirar(CANHOES[tiros++][1])
        for (let i = papeis.length - 1; i >= 0; i--) {
            cair(papeis[i], passou)
            if (papeis[i].idade >= papeis[i].vida || papeis[i].y > alto + 20) papeis.splice(i, 1)
        }
        if (resta || papeis.length) pedido = requestAnimationFrame(rodar)
        else g!.clearRect(0, 0, largo, alto)
    }
    pedido = requestAnimationFrame(rodar)

    return () => {
        cancelAnimationFrame(pedido)
        g.setTransform(1, 0, 0, 1, 0, 0)
        g.clearRect(0, 0, quadro.width, quadro.height)
    }
}
