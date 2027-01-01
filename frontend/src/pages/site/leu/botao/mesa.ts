import { estourar, GRITO, parte, saltar } from '../cena'
import { vagas } from '../escudosNaQuadra'
import { criarRastro } from '../rastro'
import { soltarFogos } from './fogos'
import { rede } from './gol'
import { arrumar, avancar, bolaDe, copiar, dar, doRetrato, FORCA_MAXIMA, GOL, goleiroJoga, GOLS_PARA_VENCER, novaPartida, parada, passarVez, pensar, retratar, TELA, terminar, type Choque, type Lado, type Nivel, type Partida, type Peteleco, type Retrato } from './regras'
import { montarSons, type Toque } from './sons'
import { afastar, anunciar, aproximar, CAMERA_LENTA, empurrao, esticar, impacto, ritmo, saltoFinal, suave, T, type Botao } from './ultimoGol'

/** The table on screen: takes the match (regras.ts) to the elements of Partida.tsx, and turns the finger, the mouse or the keys into flicks. */

export interface Partes {
    quadra: HTMLElement
    /** Everything in the court that the camera of the last goal moves. */
    cena: HTMLElement
    /** In the order of `pecas` of the match, without the ball. */
    pecas: readonly HTMLElement[]
    bola: HTMLElement
    mira: SVGPathElement
    /** The trail of the ball (../RastroDaBola.tsx). */
    rastro: SVGGElement
}

export interface Opcoes {
    /** Who the computer plays as, or null with two people. */
    nivel: Nivel | null
    /** The side of whoever is here, which is always the one on the left, or below on phones. With two people on the same device, 0. */
    eu: Lado
    /** The other side is a person on another device (ligacao.ts): its flicks come by `receber`. */
    longe: boolean
    /** Nobody flicks until `liberar`: the other person has not come. */
    presa: boolean
    /** Who begins, and the table of a match that was already going on. */
    saida: Lado
    inicio: Retrato | null
    /** A flick of here, and the table it leaves, for the other device. */
    aoLancar?: (jogada: Peteleco, fica: Retrato) => void
    /** The court standing up, on phones: team 0 attacks to the top. */
    emPe: boolean
    /** Reduced motion: the match goes on, without the shake, the jump and the strokes of the goal. */
    calma: boolean
}

export interface Aviso {
    vez: Lado
    placar: readonly [number, number]
    /** Somebody can flick now. */
    livre: boolean
    /** The ball is in the area of whoever flicks: the goalkeeper can be flicked too. */
    goleiro: boolean
    /** The ball is about to go in, and it is the last goal: who scores it. */
    decisivo: number | null
    gol: { lado: Lado; autor: number } | null
    fim: Lado | null
    /** The last goal was celebrated: time to say who won. */
    resultado: boolean
    /** Flicks since the beginning of the match. */
    lances: number
}

export interface Mesa {
    virar: (emPe: boolean) => void
    recomecar: (saida?: Lado) => void
    /** The flick of the other device, and how it ended there. */
    receber: (jogada: Peteleco, fica: Retrato) => void
    /** Straight to that table, without the flicks in between. */
    acertar: (fica: Retrato) => void
    /** The computer takes the place of the person who was on the other device. */
    porComputador: (nivel: Nivel) => void
    liberar: () => void
    /** Something is still moving: the next flick waits. */
    ocupada: () => boolean
    tirar: () => void
}

/** Room round the lines, for the goals. */
const BORDA = 26
/** What the court shows of the 1200 x 640 board (../quadras.ts), lying down. */
export const MUNDO = { x: -BORDA, y: 30 - BORDA, largo: 1200 + BORDA * 2, alto: 580 + BORDA * 2 } as const
/** The board on screen, for the drawings: standing up, it turns a quarter to the left. Who plays as team 1 sees it from the other side. */
export const giroDaQuadra = (emPe: boolean, eu: Lado = 0) => (emPe ? `matrix(0 -1 1 0 ${-MUNDO.y} ${MUNDO.x + MUNDO.largo})` : `translate(${-MUNDO.x} ${-MUNDO.y})`) + (eu ? ' rotate(180 600 320)' : '')
/** One unit of the board, in cqw of the court. */
export const unidade = (emPe: boolean) => 100 / (emPe ? MUNDO.alto : MUNDO.largo)

/** The arrow of the aim, in the board, from the middle of the button: where it begins and how much longer the strongest flick makes it. */
const MIRA = { de: 44, cresce: 105 } as const
/** How far, in the board, the finger pulls for the strongest flick, and the least that counts: closer than that, the person gave up. */
const PUXAO = 230
const DESISTE = 24
/** Half the room of a fingertip, in px, up to its corners: a button smaller than that is still easy to catch (Partida.tsx). */
const DEDO = 34
/** The celebration and the way back to the places, in seconds. */
const FESTA = 1.7
const VOLTA = 0.6
/** A knock this fast is the strongest one to be heard, and slower than the least it is not heard. */
const PANCADA = { cheia: 1300, menor: 45 } as const
/** How long the whistle of the end takes: it stops when the champion falls. */
const APITO_FINAL = 0.88
/** With reduced motion, the result waits this long after the last goal. */
const LER_O_GOL = 1.5

const limitar = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v))
/** As the shields of the presentation go to their places: a little past them and back. */
const elastico = (k: number) => 1 + 2.1 * (k - 1) ** 3 + 1.1 * (k - 1) ** 2

/** `x` and `y`: how far it is pulled, from the button. `ponteiro`: the finger or the mouse, or null with the keys and the computer. */
interface Mira { peca: number; x: number; y: number; ponteiro: number | null }
type Lugar = readonly [x: number, y: number]

export function montarMesa({ quadra, cena, pecas, bola, mira: desenhoDaMira, rastro: desenhoDoRastro }: Partes, op: Opcoes, avisar: (a: Aviso) => void): Mesa {
    const { eu } = op
    let { emPe, nivel, longe, presa } = op
    let p: Partida = op.inicio ? doRetrato(op.inicio) : novaPartida(op.saida)
    /** How the flick of the other device ended there. */
    let certo: Retrato | null = null
    let mira: Mira | null = null
    let movendo = false
    let pensando = false
    let lances = 0
    let fim: Lado | null = null
    let resultado = false
    /** `de`: where who scored was. */
    let festa: { t: number; lado: Lado; autor: number; de: Botao } | null = null
    /** The flick that ends the match, known since it began: the steps until the goal, and whether it is already in slow motion. */
    let decisivo: { passos: number; lado: Lado; autor: number; lento: boolean } | null = null
    /** The buttons scattered by the champion: the same ones, with a ball that hits nobody. */
    let onda: Partida | null = null
    /** Everybody on the way to the places, from where they were. */
    let volta: { t: number; de: readonly Botao[] } | null = null
    const rastro = criarRastro(desenhoDoRastro)
    const sons = montarSons()
    /** The whistle of the beginning was not heard yet. */
    let apitar = !op.inicio
    let giro = 0
    let quadro = 0
    let antes = 0
    let sobra = 0
    let vivo = true
    /** Pixels of the screen in one unit of the board. */
    let escala = 0
    let animacoes: (Animation | undefined)[] = []
    let pararFogos: (() => void) | null = null
    const relogios = new Set<number>()
    const depois = (ms: number, f: () => void) => {
        const r = window.setTimeout(() => { relogios.delete(r); f() }, ms)
        relogios.add(r)
    }

    const doOutro = () => (nivel !== null || longe) && p.vez !== eu
    /** The party of the end goes on by itself, and holds nobody. */
    const ocupada = () => movendo || pensando || volta !== null || (festa !== null && !resultado)
    const livre = () => !presa && !ocupada() && fim === null && !doOutro()
    const minha = (i: number) => p.pecas[i].lado === p.vez && (!p.pecas[i].goleiro || goleiroJoga(p, p.vez))
    const falar = () => avisar({ vez: p.vez, placar: [...p.placar], livre: livre(), goleiro: goleiroJoga(p, p.vez), decisivo: decisivo?.lento ? decisivo.autor : null, gol: festa && { lado: festa.lado, autor: festa.autor }, fim, resultado, lances })

    /* ---------------------------------------------------------------- Drawing */

    /** The board seen from the side of whoever is here, and back. */
    const daqui = ([x, y]: Lugar): Lugar => (eu ? [1200 - x, 640 - y] : [x, y])

    /** From the board to the court on screen, in px from its top left corner. */
    function naTela(lugar: Lugar): Lugar {
        const [x, y] = daqui(lugar)
        return emPe ? [(y - MUNDO.y) * escala, (MUNDO.x + MUNDO.largo - x) * escala] : [(x - MUNDO.x) * escala, (y - MUNDO.y) * escala]
    }

    const inteiro = (px: number) => Math.round(px * window.devicePixelRatio) / window.devicePixelRatio

    /** Buttons of whole pixels: with a part of one, the circle comes out uneven. */
    function medir() {
        escala = quadra.getBoundingClientRect().width / (emPe ? MUNDO.alto : MUNDO.largo)
        if (resultado && festa) Object.assign(p.pecas[festa.autor], lugarDoCampeao())
        desenhar()
    }

    function noQuadro(e: { clientX: number; clientY: number }): Lugar {
        const r = quadra.getBoundingClientRect()
        const [a, b] = [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height]
        return daqui(emPe ? [MUNDO.x + (1 - b) * MUNDO.largo, MUNDO.y + a * MUNDO.alto] : [MUNDO.x + a * MUNDO.largo, MUNDO.y + b * MUNDO.alto])
    }

    /** Where a piece is drawn: on the way back it is not in its place yet. The ball comes along the floor, without the bounce of the shields. */
    function onde(i: number): Botao {
        const { x, y, vx, vy, r } = p.pecas[i]
        // In slow motion there are several frames in each step of the match.
        if (decisivo?.lento) return { x: x + vx * sobra, y: y + vy * sobra, r }
        if (!volta) return { x, y, r }
        const de = volta.de[i]
        const k = limitar(volta.t / VOLTA)
        const m = (i === pecas.length ? suave : elastico)(k)
        return { x: de.x + (x - de.x) * m, y: de.y + (y - de.y) * m, r: de.r + (r - de.r) * suave(k) }
    }

    function por(el: HTMLElement, i: number) {
        const lugar = onde(i)
        const raio = i === pecas.length ? lugar.r * escala : inteiro(lugar.r * escala)
        if (i < pecas.length) {
            const largura = `${raio * 2}px`
            if (el.style.width !== largura) el.style.width = largura
        }
        const [x, y] = naTela([lugar.x, lugar.y]).map((v) => v - raio)
        // Standing still, on whole pixels too. On the way, wherever it is, or it would go in steps.
        const parado = !movendo && !volta && !(epico() && festa!.t < T.fim)
        el.style.translate = parado ? `${inteiro(x)}px ${inteiro(y)}px` : `${x.toFixed(2)}px ${y.toFixed(2)}px`
    }

    /** Where the button goes and how strong: nothing about the ball, which is for whoever plays to guess. */
    function desenharMira() {
        const v = mira ? Math.hypot(mira.x, mira.y) : 0
        // Too short to count, no aim: what is on screen is what will be flicked.
        desenhoDaMira.style.display = v < DESISTE ? 'none' : ''
        if (!mira || v < DESISTE) return
        const { x, y } = p.pecas[mira.peca]
        desenhoDaMira.setAttribute('transform', `translate(${x} ${y}) rotate(${(Math.atan2(-mira.y, -mira.x) * 180) / Math.PI})`)
        // One shape, thin at the button and thicker and thicker until the point. The stronger the flick, the longer and the thicker.
        const k = Math.min(1, v / PUXAO)
        const ponta = 28 + 10 * k
        const aba = 13 + 6 * k
        const corpo = 4.5 + 4.5 * k
        const { de, cresce } = MIRA
        const pescoco = de + 6 + cresce * k
        desenhoDaMira.setAttribute('d', `M${de} -2L${pescoco} ${-corpo}L${pescoco - 5} ${-aba}L${pescoco + ponta} 0L${pescoco - 5} ${aba}L${pescoco} ${corpo}L${de} 2Z`)
    }

    function desenhar() {
        pecas.forEach(por)
        por(bola, pecas.length)
        ;(bola.firstElementChild as HTMLElement).style.rotate = `${giro.toFixed(0)}deg`
        const { x, y } = onde(pecas.length)
        rastro.desenhar(x, y)
        desenharMira()
    }

    /* ---------------------------------------------------------------- Sound (sons.ts) */

    /** From which side of the screen a place of the board is heard: never only from one of them. */
    const ladoDe = (x: number, y: number) => limitar((naTela([x, y])[0] / (escala * (emPe ? MUNDO.alto : MUNDO.largo)) - 0.5) * 1.2, -0.6, 0.6)

    function bater({ tipo, bola: daBola, x, y, forca }: Choque) {
        if (forca < PANCADA.menor) return
        const toque: Toque = { forca: limitar(forca / PANCADA.cheia) ** 0.75, lado: ladoDe(x, y) }
        // The ball is lighter than a button.
        if (tipo === 'borda') toque.tom = daBola ? 1.35 : 0.9
        sons.tocar(tipo, toque)
    }

    /** What the ball and the buttons do on the floor, `ritmo` times slower in slow motion. */
    function arrastar(devagar = 1) {
        const b = bolaDe(p)
        const outros = movendo ? p.pecas : onda?.pecas ?? []
        const rapido = outros.reduce((v, c) => (c.lado === null ? v : Math.max(v, Math.hypot(c.vx, c.vy))), 0)
        sons.mover(movendo ? Math.hypot(b.vx, b.vy) * devagar : 0, rapido * devagar, ladoDe(b.x, b.y))
    }

    /** Everybody is in their places, and there is somebody to play with. */
    function comecou() {
        if (!apitar || presa || volta) return
        apitar = false
        sons.tocar('apito')
    }

    /* ---------------------------------------------------------------- Time */

    function pedir() { if (!quadro && vivo) quadro = requestAnimationFrame(rodar) }

    function rodar(agora: number) {
        quadro = 0
        const passou = antes ? Math.min(0.05, (agora - antes) / 1000) : 0
        antes = agora
        if (movendo) correr(passou)
        else if (festa) {
            festa.t += passou
            // The ball dies in the net.
            const b = bolaDe(p)
            const estica = epico() ? esticar(festa.t) : 0
            const fundo = festa.lado === 0 ? 1180 + GOL.fundo - b.r - 4 + Math.max(0, estica) : 20 - GOL.fundo + b.r + 4 - Math.max(0, estica)
            b.x += (fundo - b.x) * Math.min(1, passou * 22)
            rastro.seguir(passou, 0)
            if (epico()) encerrar(passou, estica)
            else {
                if (fim !== null && festa.t >= LER_O_GOL) mostrarResultado()
                if (festa.t >= FESTA && fim === null) recolocar()
            }
        } else if (volta) {
            volta.t += passou
            if (volta.t >= VOLTA || op.calma) {
                volta = null
                comecou()
                falar()
                talvezPense()
            }
        }
        desenhar()
        if (!movendo) arrastar()
        if (movendo || volta || (festa && festa.t < (epico() ? T.fim : FESTA))) pedir()
        else antes = 0
    }

    function correr(passou: number) {
        const falta = decisivo ? decisivo.passos / 120 - sobra : Infinity
        if (decisivo && !decisivo.lento && falta <= CAMERA_LENTA) {
            decisivo.lento = true
            falar()
            sons.lento(true)
            sons.tocar('tensao')
            // Up and down it stops at the court; to the sides, it goes on to the edges of the screen.
            quadra.style.overflowY = 'clip'
            const { width, height } = quadra.getBoundingClientRect()
            const [gx, gy] = naTela([decisivo.lado === 0 ? 1180 : 20, 320])
            animacoes.push(aproximar(cena, [gx / width, gy / height]))
        }
        sobra += passou * ritmo(falta)
        let feito: Lado | null = null
        // It ends in the exact step in which everything stops, whatever the screen: the goalkeepers never stop following the ball.
        while (sobra >= 1 / 120 && feito === null && !parada(p)) {
            feito = avancar(p, TELA, bater)
            sobra -= 1 / 120
            rastro.passar(bolaDe(p).x, bolaDe(p).y)
            if (decisivo) decisivo.passos--
        }
        const b = bolaDe(p)
        const v = Math.hypot(b.vx, b.vy)
        giro += v * passou * (b.vx < 0 ? -2.2 : 2.2)
        rastro.seguir(passou * ritmo(falta), v)
        arrastar(ritmo(falta))
        if (feito !== null) return marcou(feito)
        if (!parada(p)) return
        movendo = false
        rastro.apagar()
        passarVez(p)
        if (certo && !conferir(certo)) return acertar(certo)
        certo = null
        falar()
        talvezPense()
    }

    /** Whether the flick of the other device ended here as it did there. It always should. The least difference is taken out before it grows. */
    function conferir({ pecas: la, vez, placar }: Retrato): boolean {
        if (vez !== p.vez || placar.some((gols, i) => gols !== p.placar[i]) || la.some(([x, y], i) => Math.abs(x - p.pecas[i].x) > 1 || Math.abs(y - p.pecas[i].y) > 1)) return false
        la.forEach(([x, y], i) => Object.assign(p.pecas[i], { x, y }))
        return true
    }

    function acertar(fica: Retrato) {
        const de = lugares()
        certo = mira = null
        movendo = false
        p = doRetrato(fica)
        const venceu = p.placar.findIndex((gols) => gols >= GOLS_PARA_VENCER)
        if (venceu < 0) return voltar(de)
        // The match ended out of sight: the last goal is celebrated here now.
        volta = null
        p.placar[venceu]--
        marcou(venceu as Lado)
        pedir()
    }

    const lugares = (): Botao[] => p.pecas.map(({ x, y, r }) => ({ x, y, r }))

    function marcou(lado: Lado) {
        movendo = false
        if (certo && certo.placar[lado] !== p.placar[lado] + 1) return acertar(certo)
        p.placar[lado]++
        if (p.placar[lado] >= GOLS_PARA_VENCER) fim = lado
        const autor = p.ultimo[lado]
        const { x, y, r } = p.pecas[autor]
        festa = { t: 0, lado, autor, de: { x, y, r } }
        decisivo = null
        falar()
        torcer(lado)
        comemorar(festa.autor, lado)
    }

    /** The net, the stands and the bateria. At the end of the match, the whistle comes before it. */
    function torcer(lado: Lado) {
        sons.lento(false)
        sons.tocar('rede', { lado: ladoDe(lado === 0 ? 1180 : 20, bolaDe(p).y) })
        sons.tocar('torcida', { espera: 0.05, dura: 3.4 })
        if (fim === null) {
            sons.tocar('batida', { espera: 0.12 })
            sons.tocar('palmas', { espera: 0.5, dura: 2.8, forca: 0.8 })
        } else {
            sons.tocar('apitoFinal', { espera: (epico() ? T.cai : LER_O_GOL) - APITO_FINAL })
            if (!epico()) festejar(LER_O_GOL)
        }
    }

    /** The party of who won. */
    function festejar(espera = 0) {
        sons.tocar('bateria', { espera })
        // Under the bateria, and not over it.
        sons.tocar('torcida', { espera, dura: 8, tom: 0.95, forca: 0.6 })
        sons.tocar('palmas', { espera: espera + 0.3 })
    }

    /** The goal of the presentation (cena.ts), in this court. */
    function comemorar(autor: number, lado: Lado) {
        const grito = parte(quadra, 'grito')
        const estouro = parte(quadra, 'estouro')
        const { x, y } = p.pecas[autor]
        const [ax, ay] = naTela([x, y])
        const [cx, cy] = naTela([600, 320])
        // Who scores jumps in the middle of the court: the shout gives way, up or down, to the side with more room.
        const [folgaX, folgaY] = [(grito?.clientWidth ?? 0) / 2, (grito?.clientHeight ?? 0) / 2].map((meio) => meio + p.pecas[autor].r * 1.6 * escala)
        const cobre = Math.abs(ax - cx) < folgaX && Math.abs(ay - cy) < folgaY
        if (grito?.parentElement) grito.parentElement.style.translate = cobre ? `-50% calc(-50% + ${(ay - cy + (ay < cy ? folgaY : -folgaY)).toFixed(0)}px)` : ''
        if (op.calma) {
            animacoes = [grito?.animate([{ opacity: 1 }, { opacity: 1 }], GRITO)]
            return
        }
        // The strokes go to the inside of the court, from the goal where the ball got in.
        if (estouro) estouro.style.rotate = `${(lado === eu ? 0 : 180) - (emPe ? 90 : 0)}deg`
        const [gx, gy] = naTela([lado === 0 ? 1180 : 20, bolaDe(p).y])
        const ms = FESTA * 1000
        const doGol = `calc(-50% + ${(gx - cx).toFixed(1)}px) calc(-50% + ${(gy - cy).toFixed(1)}px)`
        if (epico()) {
            const camera = afastar(cena)
            camera.finished.then(() => { quadra.style.overflowY = '' }, () => {})
            animacoes.push(camera, ...estourar(quadra, doGol, 20, ms, T.grita * 1000 - 20))
        } else animacoes = [...estourar(quadra, doGol, 20, ms), saltar(escudoDe(autor), [0, 840], -360, ms)]
    }

    /* ---------------------------------------------------------------- The last goal (ultimoGol.ts) */

    const epico = () => fim !== null && !op.calma
    const escudoDe = (i: number) => pecas[i].querySelector<HTMLElement>('[data-escudo]')

    /** Whether the flick that has just begun ends the match: the same steps always end the same way. */
    function preverUltimoGol() {
        if (op.calma || !p.placar.includes(GOLS_PARA_VENCER - 1)) return null
        const copia = copiar(p)
        for (let passos = 1; passos < 120 * 9; passos++) {
            const lado = avancar(copia, TELA)
            if (lado !== null) return p.placar[lado] + 1 < GOLS_PARA_VENCER ? null : { passos, lado, autor: copia.ultimo[lado], lento: false }
            if (parada(copia)) break
        }
        return null
    }

    /** Over the name of who won, where Partida.tsx keeps the room for it. */
    function lugarDoCampeao(): { x: number; y: number } {
        const vaga = quadra.querySelector('[data-campeao]')?.getBoundingClientRect()
        const [x, y] = vaga ? noQuadro({ clientX: vaga.x + vaga.width / 2, clientY: vaga.y + vaga.height / 2 }) : [600, 320]
        return { x, y }
    }

    function mostrarResultado() {
        if (resultado) return
        resultado = true
        falar()
    }

    /** One frame of it, from the goal to the champion over the result. */
    function encerrar(passou: number, estica: number) {
        const { t, lado, autor, de } = festa!
        const campeao = p.pecas[autor]
        quadra.querySelector(`[data-rede="${lado}"]`)?.setAttribute('d', rede(lado, bolaDe(p).y, t < T.cai ? estica : 0))
        const { giro: graus, ...lugar } = saltoFinal(de, t)
        Object.assign(campeao, lugar)
        escudoDe(autor)!.style.rotate = graus ? `${graus.toFixed(1)}deg` : ''
        if (t < T.cai) return
        if (!onda) {
            campeao.m = 1e6
            // A goalkeeper who scores it leaves its area for once.
            campeao.goleiro = false
            onda = { ...p, pecas: [...p.pecas.slice(0, -1), { ...bolaDe(p), x: 600, y: 320, vx: 0, vy: 0, r: 0, m: 1e-6 }] }
            onda.pecas.forEach((c) => {
                if (c === campeao || c.lado === null) return
                const [dx, dy] = [c.x - 600, c.y - 320]
                const d = Math.hypot(dx, dy) || 1
                c.vx = (dx / d) * empurrao(d)
                c.vy = (dy / d) * empurrao(d)
            })
            animacoes.push(...impacto(cena, pecas.filter((_, i) => i !== autor)))
            sons.tocar('queda')
            festejar()
            pararFogos = soltarFogos(quadra.querySelector<HTMLCanvasElement>('[data-fogos]')!, (som, x) => sons.tocar(som, { forca: 0.55 + Math.random() * 0.45, lado: x * 1.4 - 0.7, tom: 0.85 + Math.random() * 0.3 }))
        }
        if (t >= T.resultado) {
            if (!resultado) {
                mostrarResultado()
                animacoes.push(...anunciar(quadra, cena))
            }
            const alvo = lugarDoCampeao()
            const k = suave(limitar((t - T.resultado) / (T.chega - T.resultado)))
            campeao.x += (alvo.x - campeao.x) * k
            campeao.y += (alvo.y - campeao.y) * k
        }
        // The ball of this wave does not exist.
        avancar(onda, passou, (c) => { if (c.tipo !== 'toque') bater(c) })
    }

    /** Everybody to the places of `p`, from `de`. */
    function voltar(de: readonly Botao[]) {
        festa = null
        rastro.apagar()
        volta = { t: 0, de }
        falar()
        pedir()
    }

    function recolocar() {
        const de = lugares()
        arrumar(p, (1 - festa!.lado) as Lado)
        certo = null
        voltar(de)
    }

    function lancar(jogada: Peteleco) {
        const { x, y } = p.pecas[jogada.peca]
        sons.tocar('peteleco', { forca: 0.35 + 0.65 * limitar(Math.hypot(jogada.vx, jogada.vy) / FORCA_MAXIMA), lado: ladoDe(x, y) })
        dar(p, jogada)
        decisivo = preverUltimoGol()
        movendo = true
        lances++
        antes = sobra = 0
        falar()
        pedir()
    }

    /** The turn of the computer: it waits a little, shows what it is going to do and does it. */
    function talvezPense() {
        if (nivel === null || !doOutro() || fim !== null) return
        const forca = nivel
        pensando = true
        falar()
        depois(300, () => mostrarELancar(pensar(p, forca)))
    }

    /** A flick that is not of whoever is here is seen before it happens: for less time when it is of a person, who has already let go on the other device. */
    function mostrarELancar(jogada: Peteleco, antes = 480) {
        mira = { peca: jogada.peca, x: (-jogada.vx / FORCA_MAXIMA) * PUXAO, y: (-jogada.vy / FORCA_MAXIMA) * PUXAO, ponteiro: null }
        pedir()
        depois(antes, () => {
            mira = null
            pensando = false
            lancar(jogada)
        })
    }

    /* ---------------------------------------------------------------- Hand */

    const pecaDe = (alvo: EventTarget | null) => {
        const el = alvo instanceof Element ? alvo.closest<HTMLElement>('[data-peca="mao"]') : null
        return el ? pecas.indexOf(el) : -1
    }

    function soltar() {
        if (!mira) return
        const { peca, x, y } = mira
        mira = null
        const v = Math.hypot(x, y)
        if (v < DESISTE) return pedir()
        const k = (Math.min(1, v / PUXAO) * FORCA_MAXIMA) / v
        const jogada = { peca, vx: -x * k, vy: -y * k }
        if (longe) op.aoLancar?.(jogada, retratar(terminar(p, jogada)))
        lancar(jogada)
    }

    const naMao = (e: PointerEvent) => mira !== null && mira.ponteiro === e.pointerId

    const baixo = (e: PointerEvent) => {
        if (e.button !== 0 || !livre() || (mira && mira.ponteiro !== null) || pecaDe(e.target) < 0) return
        // The room of a fingertip is bigger than the button, and two of them can be on top of each other: the nearest one.
        const [x, y] = noQuadro(e)
        const longe = (i: number) => Math.hypot(p.pecas[i].x - x, p.pecas[i].y - y)
        const peca = pecas.map((_, i) => i).filter(minha).sort((a, b) => longe(a) - longe(b))[0]
        // The finger is on a button that cannot be flicked now, and not on this one.
        if (longe(peca) * escala > Math.max(p.pecas[peca].r * escala, DEDO)) return
        quadra.setPointerCapture(e.pointerId)
        mira = { peca, x: 0, y: 0, ponteiro: e.pointerId }
        pedir()
    }
    const move = (e: PointerEvent) => {
        if (!mira || !naMao(e)) return
        const [x, y] = noQuadro(e)
        mira.x = x - p.pecas[mira.peca].x
        mira.y = y - p.pecas[mira.peca].y
        pedir()
    }
    const cima = (e: PointerEvent) => { if (naMao(e)) soltar() }
    const largar = (e: PointerEvent) => { if (naMao(e)) { mira = null; pedir() } }

    /** With the focus on a button: the arrows aim and change the strength, Enter or space flicks and Esc gives up. */
    const tecla = (e: KeyboardEvent) => {
        const peca = pecaDe(e.target)
        const seta = e.key.startsWith('Arrow')
        const solta = e.key === 'Enter' || e.key === ' '
        if (peca < 0 || !(seta || solta || (e.key === 'Escape' && mira))) return
        // The page never moves with the keys of the game, not even in the turn of the other side.
        e.preventDefault()
        if (!livre() || !minha(peca) || (mira && mira.ponteiro !== null)) return
        if (e.key === 'Escape') mira = null
        else if (!mira || mira.peca !== peca) {
            // It starts looking at the ball, with half the strength.
            const { x, y } = p.pecas[peca]
            const b = bolaDe(p)
            const k = (PUXAO * 0.5) / (Math.hypot(b.x - x, b.y - y) || 1)
            mira = { peca, x: (x - b.x) * k, y: (y - b.y) * k, ponteiro: null }
        } else if (solta) {
            if (!e.repeat) soltar()
        } else if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
            const a = ((e.key === 'ArrowLeft' ? -1 : 1) * (e.shiftKey ? 1 : 4) * Math.PI) / 180
            const { x, y } = mira
            mira.x = x * Math.cos(a) - y * Math.sin(a)
            mira.y = x * Math.sin(a) + y * Math.cos(a)
        } else {
            const v = Math.hypot(mira.x, mira.y)
            const k = limitar(v + (e.key === 'ArrowUp' ? 1 : -1) * PUXAO * 0.08, PUXAO * 0.15, PUXAO) / v
            mira.x *= k
            mira.y *= k
        }
        pedir()
    }
    /** The focus went to another place: what the keys were aiming goes away. */
    const saiu = () => { if (livre() && mira?.ponteiro === null) { mira = null; pedir() } }

    const sinal = new AbortController()
    const { signal } = sinal
    quadra.addEventListener('pointerdown', baixo, { signal })
    quadra.addEventListener('pointermove', move, { signal })
    quadra.addEventListener('pointerup', cima, { signal })
    quadra.addEventListener('pointercancel', largar, { signal })
    quadra.addEventListener('keydown', tecla, { signal })
    quadra.addEventListener('focusout', saiu, { signal })

    function esquecer() {
        relogios.forEach((r) => window.clearTimeout(r))
        relogios.clear()
        animacoes.forEach((a) => a?.cancel())
        animacoes = []
        pararFogos?.()
        pararFogos = null
        sons.calar()
        quadra.style.overflowY = ''
        if (festa && epico()) {
            escudoDe(festa.autor)!.style.rotate = ''
            quadra.querySelector(`[data-rede="${festa.lado}"]`)?.setAttribute('d', rede(festa.lado))
        }
        decisivo = onda = null
        resultado = false
    }

    // The two chosen shields open into the teams, from where they were waiting.
    const chegada = p.pecas.map(({ lado, x, y, r }) => (lado === null ? { x, y, r } : { x: vagas[lado][0], y: vagas[lado][1], r }))
    voltar(chegada)
    const olho = new ResizeObserver(medir)
    olho.observe(quadra)
    medir()
    // The page of a match that is over was opened again.
    if (p.placar.includes(GOLS_PARA_VENCER)) depois(0, () => acertar(op.inicio!))

    return {
        virar(agora) {
            emPe = agora
            medir()
        },
        recomecar(saida = eu) {
            esquecer()
            const de = lugares()
            p = novaPartida(saida)
            mira = fim = certo = null
            movendo = pensando = false
            lances = 0
            apitar = true
            voltar(de)
        },
        receber(jogada, fica) {
            certo = fica
            pensando = true
            falar()
            mostrarELancar(jogada, 120)
        },
        acertar,
        porComputador(forca) {
            nivel = forca
            longe = false
            falar()
            if (!ocupada()) talvezPense()
        },
        liberar() {
            presa = false
            comecou()
            falar()
        },
        ocupada,
        tirar() {
            vivo = false
            esquecer()
            sons.tirar()
            cancelAnimationFrame(quadro)
            olho.disconnect()
            sinal.abort()
        },
    }
}
