import * as atletismo from './cenas/atletismo'
import * as beisebol from './cenas/beisebol'
import * as futebol from './cenas/futebol'
import * as futsal from './cenas/futsal'
import * as handebol from './cenas/handebol'
import * as judo from './cenas/judo'
import { atuar, bico, bola, chapa, cores, linhasDaBola, tintaRival, traco, urso, type Chave, type Corpo, type Ponto } from './cenas/motor'
import * as natacao from './cenas/natacao'
import * as rugby from './cenas/rugby'
import * as tenis from './cenas/tenis'
import * as volei from './cenas/volei'
import * as xadrez from './cenas/xadrez'

type Pincel = CanvasRenderingContext2D

/*
 * The symbols of the sports, for the lists of modalities: the Ursão of the scenes of /times, still, at the best moment of each one,
 * with only what tells the sport (the ball, the racket, the gi). Black and white, and nothing behind it: no floor, no light, no red.
 * The sports with a scene take the pose from it; the others have one of their own here.
 */
/** The same for almost all of them, for the Ursão to have the same size in every sport. */
export const LADO = 147

export interface Simbolo {
    /** Left and bottom of the square of the scene that is shown, where the drawing starts and stands, and its side, when `LADO` is not enough. */
    caixa: [x: number, base: number, lado?: number]
    desenhar: (ctx: Pincel) => void
}

const pose = (chave: Omit<Chave, 'em'>): Corpo => atuar([{ em: 0, ...chave }])(0)
/** On him, the lapel has to be black to be seen. */
const deQuimono = (ctx: Pincel) => ({ roupa: (u: Corpo) => judo.quimono(ctx, u, cores.branco, cores.preto, 0.1) })

const onda = (de: number, ate: number, y: number, fase = 0) => {
    let d = ''
    for (let x = de; x <= ate; x += 4) d += `${d ? 'L' : 'M'}${x} ${(y + Math.sin((x + fase) * 0.16) * 3).toFixed(1)}`
    return d
}
/** Who is in the water is seen from it up; under that, two waves. */
function naAgua(ctx: Pincel, de: number, ate: number, y: number, desenhar: () => void) {
    ctx.save()
    ctx.clip(new Path2D(`${onda(de - 60, ate + 60, y)}V-400H${de - 60}Z`))
    desenhar()
    ctx.restore()
    traco(ctx, onda(de, ate, y), 4.4, cores.preto)
    traco(ctx, onda(de + 14, ate - 14, y + 13, 20), 3.4, cores.preto)
}

/** A pompom: threads that open from the hand. */
function pompom(ctx: Pincel, [x, y]: Ponto) {
    const fios = Array.from({ length: 13 }, (_, i) => { const a = (i / 13) * Math.PI * 2; return `M${x} ${y}L${x + Math.cos(a) * 14} ${y + Math.sin(a) * 14}` }).join('')
    traco(ctx, fios, 7, cores.preto)
    traco(ctx, fios, 2.6)
}

/** The table tennis racket: all black, with its handle, not to look like a ball. `giro`: 0 is standing on the hand, in degrees. */
function raqueteDeMesa(ctx: Pincel, [x, y]: Ponto, giro: number) {
    ctx.save()
    ctx.translate(x, y)
    ctx.rotate((giro * Math.PI) / 180)
    traco(ctx, 'M0 0V-18', 7.4, cores.preto)
    chapa(ctx, 'M-7 -18C-21 -24 -20 -47 0 -48C20 -47 21 -24 7 -18Z', cores.preto)
    traco(ctx, 'M-7.4 -22.4H7.4', 2.2)
    ctx.restore()
}

/** "OSS!", the greeting of the jiu-jitsu, written by hand: `x`, `y` is the top left of the first letter. */
function oss(ctx: Pincel, x: number, y: number) {
    const s = 'M14 6C14 1.6 11.4 0 7 0S0 1.8 0 6.4S3 12 7 13S14 15 14 19.6S11.4 26 7 26S0 24.4 0 20'
    ctx.save()
    ctx.translate(x, y)
    ctx.transform(0.86, -0.12, -0.14, 0.86, 0, 0)
    traco(ctx, 'M7 0C2 0 0 3 0 8V18C0 23 2 26 7 26S14 23 14 18V8C14 3 12 0 7 0Z', 7.4, cores.preto)
    for (const em of [24, 48]) {
        ctx.save()
        ctx.translate(em, 0)
        traco(ctx, s, 7.4, cores.preto)
        ctx.restore()
    }
    traco(ctx, 'M73 0V14.5M73 25.8V26', 8, cores.preto)
    ctx.restore()
}

const doFutsal = futsal.heroi(1.5)
const doFutebol = futebol.heroi(1.5)
const doHandebol = handebol.heroi(1.3)
const doVolei = volei.heroi(1.24)
const doBeisebol = beisebol.heroi(1.412)
const doXadrez = xadrez.heroi(1.26)
const doSevens = rugby.heroi(0.4)
const doXV = rugby.heroi(1.56)

/** A jump shot, the ball still in the two hands: in the lists it tells the sport better than the dunk of the scene. */
const doBasquete = pose({ q: [-10, -56], t: 4, c: 0, h: -22, b: 0, m: [31, -99], n: [34, -118], p: [-34, -22], l: [-4, -14] })
const doTenis = pose({ q: [-8, -42], t: 10, h: -8, b: 1, m: [32, -84], n: [-38, -66], p: [-36, -7], l: [18, -5], cm: 0.4, cn: -1 })
/** Low, waiting for the ball, with the racket in front of him: in the smash of the scene it is above his head. */
const daMesa = pose({ q: [-14, -36], t: 22, c: 4, h: -4, b: 0.4, m: [35, -54], n: [-38, -46], p: [-40, -5], l: [12, -5], cm: 0.8, cn: -1 })
const doSoftbol = pose({ q: [0, -42], t: 4, h: 2, b: 0.7, m: [24, -36], n: [38, -88], p: [-32, -13], l: [26, -5], cn: 0.6 })
const daAreia = pose({ q: [-8, -31], t: 38, c: 6, h: -34, b: 0.5, m: [38, -44], n: [41, -47], p: [-34, -5], l: [8, -5], cm: 0.2, cn: 0.2 })
const doJiuJitsu = pose({ q: [-6, -35], t: 24, c: 8, h: 4, b: 0.5, m: [30, -48], n: [44, -70], p: [-26, -5], l: [18, -5] })
const doKarate = pose({ q: [-4, -36], t: 4, h: 0, b: 1, m: [38, -74], n: [6, -52], p: [-38, -5], l: [26, -5], cm: 0.1, cn: 1, jp: 0 })
const doTaekwondo = pose({ q: [0, -76], t: -26, c: 4, h: 6, b: 1, m: [-36, -84], n: [18, -106], p: [42, -88], l: [2, -50], cm: 1, cn: 1, jp: 0 })
const doPolo = pose({ q: [0, -46], t: -8, c: -8, h: -2, b: 1, m: [-40, -90], n: [34, -92], p: [-6, -5], l: [8, -5], cm: -0.8, cn: 0.6 })
const daTorcida = pose({ q: [0, -72], t: 0, c: -4, h: -22, b: 1, m: [-38, -118], n: [30, -130], p: [-40, -56], l: [42, -56], cm: -0.4, cn: 0.4, jp: 0.3, jl: -0.3 })

export const simbolos: Record<string, Simbolo> = {
    atletismo: {
        caixa: [169, 11],
        desenhar(ctx) {
            // The hurdle a little smaller and closer to him than on the track, for him to be as big as in the others.
            ctx.save()
            ctx.translate(232, 0)
            ctx.scale(0.72, 0.72)
            ctx.translate(-218, 0)
            atletismo.obstaculo(ctx)
            ctx.restore()
            ctx.translate(0, 28)
            urso(ctx, atletismo.heroi(1.14))
        },
    },
    basquete: {
        caixa: [-44, 0],
        desenhar: (ctx) => urso(ctx, doBasquete, { naMao: () => bola(ctx, [doBasquete.maoP[0] + 11, doBasquete.maoP[1] - 12], 11, 0.4, linhasDaBola.basquete) }),
    },
    'beisebol-e-softbol': {
        caixa: [-46, 5],
        desenhar(ctx) {
            urso(ctx, doBeisebol, { naMao: () => beisebol.taco(ctx, doBeisebol.maoP, beisebol.rumo(1.412)) })
            bola(ctx, [82, -84], 7, 0.5, linhasDaBola.costura)
        },
    },
    softbol: {
        caixa: [-42, 5],
        desenhar: (ctx) => urso(ctx, doSoftbol, { naMao: (u) => bola(ctx, [u.maoP[0] + 14, u.maoP[1] + 2], 9, 0.5, linhasDaBola.costura) }),
    },
    'futebol-de-campo': {
        caixa: [-74, -50],
        desenhar(ctx) {
            urso(ctx, doFutebol)
            const [x, y] = bico(doFutebol.peP, doFutebol.pontaP)
            bola(ctx, [x - 7, y - 7], 9.5, 0.3, linhasDaBola.futebol)
        },
    },
    futsal: {
        caixa: [-68, 5],
        desenhar(ctx) {
            urso(ctx, doFutsal)
            const [x, y] = bico(doFutsal.peP, doFutsal.pontaP)
            bola(ctx, [x + 14, y - 3], 9.5, 0.3, linhasDaBola.futebol)
        },
    },
    handebol: {
        caixa: [-77, -44],
        desenhar: (ctx) => urso(ctx, doHandebol, { naMao: (u) => bola(ctx, [u.maoP[0] + 4, u.maoP[1] - 13], 9.5, 0.8, linhasDaBola.volei) }),
    },
    volei: {
        caixa: [-68, -48],
        desenhar(ctx) {
            urso(ctx, doVolei)
            bola(ctx, [24, -182], 10, 0.4, linhasDaBola.volei)
        },
    },
    'volei-de-areia': {
        caixa: [-58, 18],
        desenhar(ctx) {
            traco(ctx, 'M-54 1Q-40 -5 -26 1T4 1T32 1T62 1', 4.4, cores.preto)
            traco(ctx, 'M-46 11h0M-30 14h0M-12 11h0M8 14h0M26 11h0M46 13h0', 3.6, cores.preto)
            urso(ctx, daAreia)
            bola(ctx, [66, -86], 10, 0.4, linhasDaBola.volei)
        },
    },
    tenis: {
        caixa: [-54, 5],
        desenhar(ctx) {
            urso(ctx, doTenis, { naMao: (u) => tenis.raquete(ctx, u, -58, cores.preto) })
            bola(ctx, [80, -112], 6.4, 0.4, linhasDaBola.costura)
        },
    },
    'tenis-de-mesa': {
        caixa: [-58, 5],
        desenhar(ctx) {
            urso(ctx, daMesa, { naMao: (u) => raqueteDeMesa(ctx, u.maoP, 38) })
            bola(ctx, [80, -104], 5, 0)
        },
    },
    natacao: {
        caixa: [88, 22],
        desenhar: (ctx) => naAgua(ctx, 92, 226, 2, () => urso(ctx, natacao.heroi(2.46))),
    },
    'polo-aquatico': {
        caixa: [-60, -24],
        desenhar: (ctx) => naAgua(ctx, -56, 62, -44, () => urso(ctx, doPolo, { naMao: (u) => bola(ctx, [u.maoP[0] - 2, u.maoP[1] - 13], 10.5, 0.4, linhasDaBola.volei) })),
    },
    xadrez: {
        caixa: [-70, 6, 159],
        desenhar(ctx) {
            for (const [largura, cor] of [[7.4, cores.preto], [3.4, cores.branco]] as const) traco(ctx, 'M-48 -26V0M-62 0H-34', largura, cor)
            chapa(ctx, 'M-66 -30H-28V-24H-66Z', cores.branco, 3.4)
            urso(ctx, doXadrez)
            for (const [largura, cor] of [[8.6, cores.preto], [4.4, cores.branco]] as const) traco(ctx, 'M34 -44V-4M14 0H54', largura, cor)
            chapa(ctx, 'M-8 -48H78V-42H-8Z', cores.branco, 3.4)
            chapa(ctx, 'M-4 -52H74V-48H-4Z', cores.preto, 2.4)
            xadrez.peca(ctx, 'rei', [54, -53], 0, true)
            xadrez.peca(ctx, 'rainha', [doXadrez.maoL[0] + 7, doXadrez.maoL[1] + 8], 0.2, false, 1.2)
        },
    },
    judo: {
        caixa: [-75, 5],
        desenhar(ctx) {
            urso(ctx, judo.rival(0.6), { tinta: tintaRival, roupa: (u) => judo.quimono(ctx, u, cores.preto, cores.branco, 0.1) })
            urso(ctx, judo.heroi(0.6), deQuimono(ctx))
        },
    },
    'jiu-jitsu': {
        caixa: [-37, 5],
        desenhar(ctx) {
            urso(ctx, doJiuJitsu, deQuimono(ctx))
            oss(ctx, 38, -126)
        },
    },
    karate: { caixa: [-48, 5], desenhar: (ctx) => urso(ctx, doKarate, deQuimono(ctx)) },
    taekwondo: { caixa: [-47, -32], desenhar: (ctx) => urso(ctx, doTaekwondo, deQuimono(ctx)) },
    'rugby-sevens': {
        caixa: [-183, 4],
        desenhar(ctx) {
            const { em, giro } = rugby.ondeBola(0.4, doSevens)
            urso(ctx, doSevens, { naMaoDeLonge: () => rugby.oval(ctx, [em[0] + 3, em[1] - 3], giro) })
        },
    },
    'rugby-xv': {
        caixa: [-89, -44, 159],
        desenhar(ctx) {
            const { em, giro } = rugby.ondeBola(1.56, doXV)
            urso(ctx, doXV, { naMao: () => rugby.oval(ctx, [em[0] + 7, em[1] - 2], giro) })
        },
    },
    cheerleading: {
        caixa: [-57, -38],
        desenhar(ctx) {
            urso(ctx, daTorcida, { naMaoDeLonge: (u) => pompom(ctx, u.maoL) })
            pompom(ctx, daTorcida.maoP)
        },
    },
}
