import { AREA, GOL } from './gol'

/*
 * The rules and the physics of the table: no drawing here, only numbers. The board is the 1200 x 640 of the court (../quadras.ts);
 * team 0 attacks to the right and team 1 to the left. The same state and the same flick always end the same way, which is how
 * the computer thinks: it tries many flicks on a copy and picks one.
 */

export type Lado = 0 | 1
export type Nivel = 'facil' | 'medio' | 'dificil'

export interface Peca { x: number; y: number; vx: number; vy: number; r: number; m: number; lado: Lado | null; goleiro: boolean }
export interface Partida { pecas: Peca[]; vez: Lado; placar: [number, number]; /** The button that was flicked met the ball. */ tocou: boolean; /** The last button of each side to meet the ball: who scored. */ ultimo: [number, number]; /** The piece of the last flick. */ chutou: number }
export interface Peteleco { peca: number; vx: number; vy: number }
/** `toque`: a button and the ball. `bola`: it is the ball, and not a button, that knocks on the edge or on the post. */
export type Choque = { tipo: 'toque' | 'botoes' | 'borda' | 'trave'; bola: boolean; x: number; y: number; forca: number }

/** The table with everything stopped: what one device tells the other (online.ts). The positions are in the order of `pecas`. */
export interface Retrato { pecas: [x: number, y: number][]; vez: Lado; placar: [number, number]; ultimo: [number, number] }

export const QUADRA = { x0: 20, x1: 1180, y0: 30, y1: 610 } as const
export { GOL }
export const RAIO = 32
export const RAIO_GOLEIRO = 29
export const RAIO_BOLA = 15
export const FORCA_MAXIMA = 1650
export const GOLS_PARA_VENCER = 2
const PASSO = 1 / 240
/** One step of the match on screen, in seconds (mesa.ts). */
export const TELA = 1 / 120 - 1e-6
const GOLEIRO_X = 58
/** Closer than this to a goal line, the ball is hard to take out: there is hardly room for a button behind it. */
const FUNDO = 70

const linha: [number, number][] = [[230, 320], [390, 150], [390, 490], [505, 320]]
/** Not Math.hypot: its last digits change from one browser to another, and two devices have to see the same match. */
const norma = (x: number, y: number) => Math.sqrt(x * x + y * y)

/** Everybody back to the places. `saida`: who starts, with a button near the ball; the other pivô waits out of the circle. */
export function arrumar(p: Partida, saida: Lado) {
    p.vez = saida
    p.tocou = false
    p.ultimo = [4, 9]
    p.pecas = []
    for (const lado of [0, 1] as const) {
        const em = (x: number, y: number) => p.pecas.push({ x: lado ? 1200 - x : x, y, vx: 0, vy: 0, r: RAIO, m: 3, lado, goleiro: false })
        p.pecas.push({ x: lado ? 1200 - GOLEIRO_X : GOLEIRO_X, y: 320, vx: 0, vy: 0, r: RAIO_GOLEIRO, m: 5, lado, goleiro: true })
        linha.forEach(([x, y], i) => em(i === 3 && lado !== saida ? 410 : x, y))
    }
    p.pecas.push({ x: 600, y: 320, vx: 0, vy: 0, r: RAIO_BOLA, m: 1, lado: null, goleiro: false })
}

export function novaPartida(saida: Lado = 0): Partida {
    const p: Partida = { pecas: [], vez: saida, placar: [0, 0], tocou: false, ultimo: [4, 9], chutou: 4 }
    arrumar(p, saida)
    return p
}

export const bolaDe = (p: Partida) => p.pecas[p.pecas.length - 1]
export const copiar = (p: Partida): Partida => ({ ...p, placar: [...p.placar], ultimo: [...p.ultimo], pecas: p.pecas.map((c) => ({ ...c })) })
/** The side whose goal line the ball is close to, or null. */
const noFundo = (b: Peca): Lado | null => (b.x - QUADRA.x0 < FUNDO ? 0 : QUADRA.x1 - b.x < FUNDO ? 1 : null)

/** One flick each: after everything stops, it is always the other side. */
export function passarVez(p: Partida) {
    p.vez = (1 - p.vez) as Lado
}

export const parada = (p: Partida) => p.pecas.every((c) => c.vx === 0 && c.vy === 0)

export function dar(p: Partida, { peca, vx, vy }: Peteleco) {
    const c = p.pecas[peca]
    p.tocou = false
    p.chutou = peca
    const v = norma(vx, vy)
    const k = v > FORCA_MAXIMA ? FORCA_MAXIMA / v : 1
    c.vx = vx * k
    c.vy = vy * k
}

const prender = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v))

/** With the ball in the area of `lado`, its goalkeeper can be flicked too, as any button. */
export function goleiroJoga(p: Partida, lado: Lado): boolean {
    const { x, y } = bolaDe(p)
    return norma(x - (lado === 0 ? QUADRA.x0 : QUADRA.x1), y - prender(y, AREA.y0, AREA.y1)) <= AREA.raio
}

/** The goalkeeper, whole, in the area of its side: at the edge it loses the speed that would take it out. */
function prenderNaArea(c: Peca) {
    const [linha, frente] = c.lado === 0 ? [QUADRA.x0, 1] : [QUADRA.x1, -1]
    const limite = AREA.raio - c.r
    const meio = prender(c.y, AREA.y0, AREA.y1)
    let [dx, dy] = [(c.x - linha) * frente, c.y - meio]
    if (dx < c.r) {
        dx = c.r
        if (c.vx * frente < 0) c.vx = 0
    }
    const d = norma(dx, dy)
    if (d > limite) {
        const [nx, ny] = [dx / d, dy / d]
        dx = Math.max(c.r, nx * limite)
        dy = Math.sign(dy) * Math.sqrt(limite * limite - dx * dx)
        const vn = c.vx * frente * nx + c.vy * ny
        if (vn > 0) { c.vx -= vn * nx * frente; c.vy -= vn * ny }
    }
    c.x = linha + dx * frente
    c.y = meio + dy
}

/** One step of time. Returns who scored, or null. `aoBater`: each knock, for who makes the sound of it (mesa.ts). */
function passo(p: Partida, dt: number, aoBater?: (c: Choque) => void): Lado | null {
    const { pecas } = p
    const bola = bolaDe(p)
    const n = pecas.length
    for (const c of pecas) {
        const v = norma(c.vx, c.vy)
        if (c.goleiro && v === 0) {
            // The goalkeeper slides along the line after the ball, slower than a good shot. Pushed out of it, it comes back at the same pace.
            const [dx, dy] = [(c.lado === 0 ? GOLEIRO_X : 1200 - GOLEIRO_X) - c.x, prender(bola.y, GOL.y0 + 18, GOL.y1 - 18) - c.y]
            const k = Math.min(1, (80 * dt) / (norma(dx, dy) || 1))
            c.x += dx * k
            c.y += dy * k
        }
        if (v === 0) continue
        const freio = (c === bola ? 140 + 0.5 * v : 430 + 0.9 * v) * dt
        const k = v <= freio || v < 16 ? 0 : (v - freio) / v
        c.vx *= k
        c.vy *= k
        c.x += c.vx * dt
        c.y += c.vy * dt
    }
    for (let i = 0; i < n; i++) {
        for (let j = i + 1; j < n; j++) {
            const [a, b] = [pecas[i], pecas[j]]
            const [dx, dy] = [b.x - a.x, b.y - a.y]
            const perto = a.r + b.r
            const d2 = dx * dx + dy * dy
            if (d2 >= perto * perto) continue
            const d = Math.sqrt(d2) || 0.01
            const [nx, ny] = [dx / d, dy / d]
            // The buttons push the goalkeeper, the ball does not: a save is a save. The one that was flicked kicks as any button.
            const [ia, ib] = [a.goleiro && b === bola && i !== p.chutou ? 0 : 1 / a.m, 1 / b.m]
            const sobra = (perto - d) / (ia + ib)
            a.x -= nx * sobra * ia
            a.y -= ny * sobra * ia
            b.x += nx * sobra * ib
            b.y += ny * sobra * ib
            const vn = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny
            if (vn >= 0) continue
            const impulso = (-1.86 * vn) / (ia + ib)
            a.vx -= impulso * ia * nx
            a.vy -= impulso * ia * ny
            b.vx += impulso * ib * nx
            b.vy += impulso * ib * ny
            if (b === bola && a.lado !== null) {
                // A save is not a touch: the goalkeeper only plays the ball when it is the one flicked.
                const jogou = !a.goleiro || i === p.chutou
                if (jogou && a.lado === p.vez) p.tocou = true
                if (jogou) p.ultimo[a.lado] = i
            }
            aoBater?.({ tipo: b === bola ? 'toque' : 'botoes', bola: b === bola, x: a.x + nx * a.r, y: a.y + ny * a.r, forca: -vn })
        }
    }
    for (const c of pecas) {
        if (c.goleiro) {
            prenderNaArea(c)
            continue
        }
        const dentro = c === bola && c.y > GOL.y0 && c.y < GOL.y1
        if (dentro) {
            if (c.x < QUADRA.x0 - c.r * 0.6) return 1
            if (c.x > QUADRA.x1 + c.r * 0.6) return 0
            // The posts.
            for (const x of [QUADRA.x0, QUADRA.x1]) {
                for (const y of [GOL.y0, GOL.y1]) {
                    const [dx, dy] = [c.x - x, c.y - y]
                    const d = norma(dx, dy)
                    if (d >= c.r || d === 0) continue
                    const [nx, ny] = [dx / d, dy / d]
                    c.x = x + nx * c.r
                    c.y = y + ny * c.r
                    const vn = c.vx * nx + c.vy * ny
                    if (vn < 0) { c.vx -= 1.7 * vn * nx; c.vy -= 1.7 * vn * ny; aoBater?.({ tipo: 'trave', bola: true, x, y, forca: -vn }) }
                }
            }
        } else {
            const [a, b] = [QUADRA.x0 + c.r, QUADRA.x1 - c.r]
            if (c.x < a) { c.x = a; if (c.vx < 0) { aoBater?.({ tipo: 'borda', bola: c === bola, x: QUADRA.x0, y: c.y, forca: -c.vx }); c.vx *= -0.7 } }
            if (c.x > b) { c.x = b; if (c.vx > 0) { aoBater?.({ tipo: 'borda', bola: c === bola, x: QUADRA.x1, y: c.y, forca: c.vx }); c.vx *= -0.7 } }
        }
        const [a, b] = [QUADRA.y0 + c.r, QUADRA.y1 - c.r]
        if (c.y < a) { c.y = a; if (c.vy < 0) { aoBater?.({ tipo: 'borda', bola: c === bola, x: c.x, y: QUADRA.y0, forca: -c.vy }); c.vy *= -0.7 } }
        if (c.y > b) { c.y = b; if (c.vy > 0) { aoBater?.({ tipo: 'borda', bola: c === bola, x: c.x, y: QUADRA.y1, forca: c.vy }); c.vy *= -0.7 } }
    }
    return null
}

/** Goes on for `dt` seconds. Returns who scored in it, or null. */
export function avancar(p: Partida, dt: number, aoBater?: (c: Choque) => void): Lado | null {
    for (let t = 0; t < dt; t += PASSO) {
        const gol = passo(p, PASSO, aoBater)
        if (gol !== null) return gol
    }
    return null
}

/** The table after a flick, already with the next one to play: at once, what the screen takes some seconds to show. */
export function terminar(p: Partida, jogada: Peteleco): Partida {
    const fim = copiar(p)
    dar(fim, jogada)
    for (;;) {
        const lado = avancar(fim, TELA)
        if (lado !== null) {
            fim.placar[lado]++
            if (fim.placar[lado] < GOLS_PARA_VENCER) arrumar(fim, (1 - lado) as Lado)
            return fim
        }
        if (parada(fim)) {
            passarVez(fim)
            return fim
        }
    }
}

export const retratar = (p: Partida): Retrato => ({ pecas: p.pecas.map(({ x, y }) => [x, y]), vez: p.vez, placar: [...p.placar], ultimo: [...p.ultimo] })
export function doRetrato({ pecas, vez, placar, ultimo }: Retrato): Partida {
    const p = novaPartida(vez)
    pecas.forEach(([x, y], i) => Object.assign(p.pecas[i], { x, y }))
    return { ...p, placar: [...placar], ultimo: [...ultimo] }
}

/** The flick that ends by itself, up to the ball stopping. */
function prever(p: Partida, jogada: Peteleco): { fim: Partida; gol: Lado | null } {
    const fim = copiar(p)
    dar(fim, jogada)
    // Coarser steps than the ones on screen: twice as fast, and close enough to choose.
    for (let i = 0; i < 120 * 5; i++) {
        const gol = passo(fim, PASSO * 2)
        if (gol !== null) return { fim, gol }
        if (i > 10 && parada(fim)) break
    }
    return { fim, gol: null }
}

const erro: Record<Nivel, { graus: number; forca: number }> = { facil: { graus: 6, forca: 0.22 }, medio: { graus: 2.6, forca: 0.12 }, dificil: { graus: 1, forca: 0.04 } }
/** Part of the error in the angle and in the strength, to see how risky a flick is. */
const DESVIOS = [[-0.9, 0.5], [-0.6, -0.8], [-0.3, 1], [0.3, -1], [0.6, 0.8], [0.9, -0.5]] as const

/** The same flick, off by some degrees and by a part of the strength. */
function desviar({ peca, vx, vy }: Peteleco, graus: number, forca: number): Peteleco {
    const angulo = Math.atan2(vy, vx) + (graus * Math.PI) / 180
    const v = norma(vx, vy) * (1 + forca)
    return { peca, vx: Math.cos(angulo) * v, vy: Math.sin(angulo) * v }
}

/**
 * The flick of the computer: every button, to several corners, with several strengths. The best one goes out with the error of the level.
 * With the ball in its area, the goalkeeper can play too, as the one of whoever plays against it.
 */
export function pensar(p: Partida, nivel: Nivel, sorte: () => number = Math.random): Peteleco {
    const lado = p.vez
    const bola = bolaDe(p)
    const golX = lado === 0 ? QUADRA.x1 : QUADRA.x0
    const frente = lado === 0 ? 1 : -1
    const fundo = noFundo(bola)
    const e = erro[nivel]
    const lances: { nota: number; jogada: Peteleco }[] = []

    /** How good the table is for the computer after a flick. */
    function avaliar(jogada: Peteleco): number {
        const { fim, gol } = prever(p, jogada)
        const b = bolaDe(fim)
        const avanco = lado === 0 ? b.x : 1200 - b.x
        let nota = avanco - Math.abs(b.y - 320) * 0.35
        // By a goal line, any of them, the ball is no good to anybody.
        if (noFundo(b) !== null) nota -= 900
        if (gol !== null) nota = gol === lado ? 5000 - (norma(jogada.vx, jogada.vy) / FORCA_MAXIMA) * 100 : -5000
        if (!fim.tocou) nota -= 1500
        // The rival flicks next: a ball close to one of its buttons is a present.
        const rival = Math.min(...fim.pecas.filter((q) => q.lado === 1 - lado && !q.goleiro).map((q) => norma(q.x - b.x, q.y - b.y)))
        return nota + Math.min(rival, 260) * 0.7
    }

    p.pecas.forEach((c, i) => {
        if (c.lado !== lado || (c.goleiro && !goleiroJoga(p, lado))) return
        const alvos: [number, number][] = [234, 258, 290, 320, 350, 382, 406].map((y) => [golX, y])
        alvos.push([golX, -260], [golX, 900], [bola.x + frente * 300, bola.y])
        // Out of the goal line: along it, to both sides, and across the court.
        if (fundo !== null) alvos.push([bola.x, -400], [bola.x, 1040], [600, 30], [600, 610], [fundo === 0 ? 300 : 900, 320])
        const angulos = alvos.flatMap(([x, y]) => {
            const d = norma(x - bola.x, y - bola.y) || 1
            const [ux, uy] = [(x - bola.x) / d, (y - bola.y) / d]
            const [gx, gy] = [bola.x - ux * (c.r + bola.r) - c.x, bola.y - uy * (c.r + bola.r) - c.y]
            const g = norma(gx, gy) || 1
            return (gx * ux + gy * uy) / g > 0.2 ? [Math.atan2(gy, gx)] : []
        })
        angulos.push(Math.atan2(bola.y - c.y, bola.x - c.x))
        for (const angulo of angulos) {
            for (const forca of [0.45, 0.7, 1]) {
                const jogada = { peca: i, vx: Math.cos(angulo) * FORCA_MAXIMA * forca, vy: Math.sin(angulo) * FORCA_MAXIMA * forca }
                lances.push({ nota: avaliar(jogada), jogada })
            }
        }
    })
    lances.sort((a, b) => b.nota - a.nota)
    // In its own half, a flick a little off can be an own goal: the best ones are tried again with the errors of the level.
    if (Math.abs(bola.x - golX) > 600) {
        const firmes = lances.splice(0, 12).map(({ nota, jogada }) => {
            const notas = DESVIOS.map(([graus, forca]) => avaliar(desviar(jogada, graus * e.graus, forca * e.forca)))
            return { nota: (nota + notas.reduce((soma, n) => soma + n)) / (1 + notas.length), jogada }
        })
        lances.unshift(...firmes.sort((a, b) => b.nota - a.nota))
    }
    const { jogada } = lances[0]
    return desviar(jogada, (sorte() + sorte() - 1) * e.graus, (sorte() * 2 - 1) * e.forca)
}
