import { TAXA, type Som } from './ondas'
import { acordar, contexto, dormir, ouvirSom, somLigado } from './audio'
import torcida from './torcida.mp3'

/** What is heard of the match (mesa.ts): the waves of ondas.ts and the stands, each one from its side of the screen and as strong as what happened. */

/** `forca`: up to 1, weaker is also darker. `lado`: from -1, the left, to 1. `tom`: 1 as it was made, higher above it. `espera`: in seconds. `dura`: it fades until then, in seconds, instead of going on to its end. */
export interface Toque { forca?: number; lado?: number; tom?: number; espera?: number; dura?: number }

export interface Sons {
    tocar: (som: Som, toque?: Toque) => void
    /** Once in each frame: how fast the ball and the fastest button go, in the board, and the side of the ball. */
    mover: (bola: number, botoes: number, lado: number) => void
    /** The slow motion of the last goal: everything as from under water. */
    lento: (sim: boolean) => void
    /** The match begins again: what was still sounding stops. */
    calar: () => void
    tirar: () => void
}

const VOLUME: Record<Som, number> = { peteleco: 0.5, toque: 0.7, botoes: 0.4, borda: 0.6, trave: 0.4, rede: 0.6, torcida: 0.4, palmas: 0.22, batida: 0.9, bateria: 0.95, apito: 0.16, apitoFinal: 0.34, tensao: 0.7, queda: 0.85, fogos: 0.3, confete: 0.25, rolar: 0.3, deslizar: 0.1 }
const ABERTO = 18000
/** The same sound again, before this many seconds, is only heard if it is stronger. */
const JUNTOS = 0.035
const MUITOS = 26

/** The sounds, the same in every match. One that is not here yet is not heard: the match never waits for it. */
const prontos = new Map<Som, AudioBuffer>()

let feitos = false
/** The ones made with numbers, in oficina.ts. */
function fazer() {
    if (feitos || !somLigado()) return
    feitos = true
    const oficina = new Worker(new URL('./oficina.ts', import.meta.url), { type: 'module' })
    oficina.onmessage = ({ data }: MessageEvent<{ som: Som; pontos: Float32Array<ArrayBuffer> } | null>) => {
        if (!data) return oficina.terminate()
        const pronto = new AudioBuffer({ length: data.pontos.length, sampleRate: TAXA })
        pronto.copyToChannel(data.pontos, 0)
        prontos.set(data.som, pronto)
    }
}

let baixando = false
/** The stands, the only one that comes from a file. Without it, the goal still has the net and the bateria. */
function baixar(ctx: AudioContext) {
    if (baixando || prontos.has('torcida')) return
    baixando = true
    fetch(torcida)
        .then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(new Error(String(r.status)))))
        .then((dados) => ctx.decodeAudioData(dados))
        .then((pronto) => prontos.set('torcida', pronto))
        .catch(() => {})
        .finally(() => { baixando = false })
}

interface Laco { fonte: AudioBufferSourceNode; volume: GainNode; lado: StereoPannerNode }

/** Null until what goes on and on is made. */
function montarSaida(ctx: AudioContext) {
    const [rolar, deslizar] = [prontos.get('rolar'), prontos.get('deslizar')]
    if (!rolar || !deslizar) return null
    const camera = new BiquadFilterNode(ctx, { type: 'lowpass', frequency: ABERTO, Q: 0.5 })
    const geral = new GainNode(ctx, { gain: 0.8 })
    // Many at the same time never break the sound.
    const limite = new DynamicsCompressorNode(ctx, { threshold: -7, knee: 5, ratio: 12, attack: 0.002, release: 0.18 })
    camera.connect(geral).connect(limite).connect(ctx.destination)
    const laco = (buffer: AudioBuffer): Laco => {
        const fonte = new AudioBufferSourceNode(ctx, { buffer, loop: true })
        const volume = new GainNode(ctx, { gain: 0 })
        const lado = new StereoPannerNode(ctx)
        fonte.connect(volume).connect(lado).connect(camera)
        fonte.start()
        return { fonte, volume, lado }
    }
    return { camera, geral, limite, bola: laco(rolar), botoes: laco(deslizar) }
}

export function montarSons(): Sons {
    let saida: ReturnType<typeof montarSaida> | null = null
    const vivos = new Map<AudioBufferSourceNode, GainNode>()
    const ultimos = new Map<Som, { quando: number; forca: number }>()
    let movendo = false

    function abrir() {
        const ctx = contexto()
        if (ctx) {
            baixar(ctx)
            saida ??= montarSaida(ctx)
        }
        return ctx && saida ? { ctx, ...saida } : null
    }

    function mover(bola: number, botoes: number, lado: number) {
        if (!movendo && !bola && !botoes) return
        const s = abrir()
        if (!s) return
        movendo = bola > 0 || botoes > 0
        const agora = s.ctx.currentTime
        const por = (laco: Laco, som: Som, v: number, cheio: number) => {
            const k = Math.min(1, v / cheio)
            laco.volume.gain.setTargetAtTime(VOLUME[som] * k ** 1.3, agora, 0.025)
            if (v) laco.fonte.playbackRate.setTargetAtTime(0.55 + 0.95 * k, agora, 0.03)
        }
        por(s.bola, 'rolar', bola, 1500)
        por(s.botoes, 'deslizar', botoes, 1500)
        s.bola.lado.pan.setTargetAtTime(lado, agora, 0.03)
    }

    function lento(sim: boolean) {
        if (saida) saida.camera.frequency.setTargetAtTime(sim ? 420 : ABERTO, saida.camera.context.currentTime, sim ? 0.07 : 0.015)
    }

    function calar() {
        vivos.forEach((volume, fonte) => {
            const agora = volume.context.currentTime
            volume.gain.cancelScheduledValues(agora)
            volume.gain.setTargetAtTime(0, agora, 0.02)
            fonte.stop(agora + 0.1)
        })
        vivos.clear()
        mover(0, 0, 0)
        lento(false)
    }

    const fio = new AbortController()
    const { signal } = fio
    for (const gesto of ['pointerdown', 'pointerup', 'keydown'] as const) document.addEventListener(gesto, acordar, { signal, capture: true, passive: true })
    // With the page behind another one there are no frames, and what was rolling would go on.
    document.addEventListener('visibilitychange', () => { if (document.hidden) mover(0, 0, 0) }, { signal })
    const parar = ouvirSom(() => {
        if (somLigado()) return fazer()
        // Already off for `contexto`: straight to what is sounding.
        saida?.bola.volume.gain.setTargetAtTime(0, 0, 0.02)
        saida?.botoes.volume.gain.setTargetAtTime(0, 0, 0.02)
        movendo = false
        calar()
    })
    acordar()
    fazer()

    return {
        tocar(som, { forca = 1, lado = 0, tom = 1, espera = 0, dura } = {}) {
            const s = abrir()
            const buffer = prontos.get(som)
            if (!s || !buffer || vivos.size >= MUITOS) return
            const quando = s.ctx.currentTime + espera
            const antes = ultimos.get(som)
            if (antes && Math.abs(quando - antes.quando) < JUNTOS && forca <= antes.forca) return
            ultimos.set(som, { quando, forca })
            // Never twice exactly the same.
            const fonte = new AudioBufferSourceNode(s.ctx, { buffer, playbackRate: tom * (0.96 + Math.random() * 0.08) })
            const volume = new GainNode(s.ctx, { gain: VOLUME[som] * forca })
            fonte.connect(new BiquadFilterNode(s.ctx, { type: 'lowpass', frequency: 1200 + 10800 * forca, Q: 0.5 }))
                .connect(volume)
                .connect(new StereoPannerNode(s.ctx, { pan: lado }))
                .connect(som === 'tensao' ? s.geral : s.camera)
            vivos.set(fonte, volume)
            fonte.onended = () => vivos.delete(fonte)
            fonte.start(quando)
            if (dura) {
                volume.gain.setValueAtTime(VOLUME[som] * forca, quando + dura * 0.4)
                volume.gain.linearRampToValueAtTime(0, quando + dura)
                fonte.stop(quando + dura)
            }
        },
        mover,
        lento,
        calar,
        tirar() {
            calar()
            fio.abort()
            parar()
            const s = saida
            if (s) window.setTimeout(() => {
                for (const laco of [s.bola, s.botoes]) laco.fonte.stop()
                s.limite.disconnect()
            }, 120)
            dormir()
        },
    }
}
