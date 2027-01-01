import { atuar, chapa, cores, estilhacos, foco, impacto, passagem, sombraNoChao, traco, trajeto, urso, valor, velocidade, type Cena, type Ponto } from './motor'

const ENTRA = 1.42
const SAI = 1.92
const entrada: Ponto = [72, 0]

/** From the block, stretched like an arrow, and then the butterfly that opens the water. */
export const heroi = atuar([
    { em: 0, q: [-86, -80], t: 70, c: 16, h: 28, m: [-58, -40], n: [-54, -40], p: [-94, -41], l: [-74, -41] },
    { em: 0.36, f: 0.5, q: [-92, -74], t: 74, c: 18, h: 30, m: [-60, -40], n: [-56, -40] },
    { em: 0.54, q: [-70, -86], t: 58, c: 0, h: 0, m: [-10, -112], n: [-6, -110], p: [-96, -44], l: [-84, -44], cm: 0.6, cn: 0.6 },
    { em: 0.74, q: [-38, -98], t: 70, c: -4, h: 16, b: 0.3, m: [36, -122], n: [38, -118], p: [-78, -86], l: [-76, -80] },
    { em: 1.18, q: [2, -84], t: 98, c: 0, h: 44, b: 0.3, m: [72, -78], n: [72, -74], p: [-42, -96], l: [-42, -90], cm: 0.2, cn: 0.2 },
    { em: 1.36, q: [34, -40], t: 122, c: 0, h: 62, m: [90, -2], n: [90, 0], p: [-4, -74], l: [-4, -68] },
    { em: 1.54, q: [78, 26], t: 112, h: 50, m: [136, 50], n: [136, 52], p: [44, -8], l: [44, -4] },
    { em: 1.74, q: [104, 40], t: 72, c: -6, h: 0, m: [160, 24], n: [160, 26], p: [62, 48], l: [62, 50] },
    { em: SAI, q: [122, 16], t: 40, c: -14, h: -22, b: 0.8, m: [96, 2], n: [104, -2], p: [92, 48], l: [92, 50], cm: -0.6, cn: -0.6 },
    { em: 2.16, q: [140, -6], t: 28, c: -16, h: -30, b: 1, m: [104, -88], n: [186, -96], p: [122, 40], l: [122, 42], cm: -0.5, cn: 0.5 },
    { em: 2.6, q: [160, -6], t: 32, c: -14, h: -26, b: 1, m: [128, -98], n: [214, -92], p: [134, 38], l: [134, 40], cm: -0.4, cn: 0.6 },
    { em: 2.86, q: [180, 4], t: 58, c: -6, h: 6, b: 0.6, m: [240, -44], n: [244, -42], p: [144, 36], l: [144, 38], cm: 0.6 },
    { em: 3.2, q: [212, 30], t: 100, h: 40, b: 0, m: [268, 34], n: [270, 36], p: [172, 12], l: [172, 14] },
], { piso: false })

const ondas = (x0: number, y: number, t: number, altura: number) => {
    let d = `M${x0 - 220} ${y}`
    for (let x = x0 - 220; x <= x0 + 220; x += 8) d += `L${x} ${(y + Math.sin(x * 0.075 + t * 5) * altura + Math.sin(x * 0.031 - t * 3) * altura * 0.7).toFixed(1)}`
    return d
}

const camera = trajeto([[0, -62, -66], [0.4, -58, -68], [0.8, -12, -88], [1.2, 14, -76], [ENTRA, 56, -56], [SAI, 128, -56], [2.6, 162, -62], [3.2, 180, -56]])
const perto = valor([[0, 0.94], [0.5, 0.9], [1.1, 0.98], [ENTRA + 0.1, 0.84], [2.1, 0.94], [2.6, 1], [3.2, 0.92]])

export const natacao: Cena = {
    dura: 3.2,
    capa: 2.46,
    camera: (t) => ({ em: camera(t), perto: perto(t) }),
    tremores: [[ENTRA, 6], [SAI, 5]],
    desenhar(ctx, t) {
        const u = heroi(t)
        const [cx] = camera(t)
        foco(ctx, [-4, -92], t, passagem(t, 0.62, 0.8) * (1 - passagem(t, 1.2, 1.32)), 84)
        foco(ctx, [156, -64], t, passagem(t, 2.02, 2.2) * (1 - passagem(t, 2.62, 2.8)), 84)
        velocidade(ctx, u.quadril, t, 24, 0.5 * passagem(t, 0.55, 0.65) * (1 - passagem(t, 1.25, 1.4)))
        // Behind the Ursão: the far water and the lane.
        ctx.fillStyle = cores.escuro
        ctx.fillRect(cx - 300, -7, 600, 400)
        traco(ctx, ondas(cx, -7, t, 1.2), 1.4, 'rgb(255 255 255 / 0.55)')
        let raia = ''
        for (let x = Math.floor((cx - 220) / 14) * 14; x < cx + 220; x += 14) raia += `M${x} ${-3 + Math.sin(x * 0.05 + t * 4)}h6`
        traco(ctx, raia, 3, 'rgb(255 255 255 / 0.5)')
        chapa(ctx, 'M-190 -30H-62L-68 -36H-190Z', cores.branco, 3.4)
        chapa(ctx, 'M-190 -30H-66V40H-190Z', cores.preto)
        chapa(ctx, 'M-190 -30H-98V40H-190Z', cores.fechado)
        if (t < 0.6) sombraNoChao(ctx, 0, 400)
        impacto(ctx, [entrada[0] + 6, -4], t - ENTRA, 46, 5)
        impacto(ctx, [128, -20], t - SAI, 54, 7)
        urso(ctx, u)
        // In front of it: the water it is in.
        const frente = new Path2D(`${ondas(cx, 6, t, 2)}V400H${cx - 220}Z`)
        ctx.save()
        ctx.globalAlpha = 0.9
        ctx.fillStyle = cores.escuro
        ctx.fill(frente)
        ctx.restore()
        traco(ctx, ondas(cx, 6, t, 2), 2.2)
        traco(ctx, `${ondas(cx, 26, t * 0.8 + 2, 2)}${ondas(cx, 50, t * 0.7 + 5, 2.4)}`, 1.4, 'rgb(255 255 255 / 0.3)')
        for (const [onde, quando, n, forca, semente] of [[entrada, ENTRA, 54, 330, 2], [[entrada[0] - 26, 0], ENTRA + 0.1, 30, 250, 5], [[118, 0], SAI, 60, 330, 8], [[146, 2], SAI + 0.14, 34, 240, 3], [[214, 2], 2.92, 34, 240, 6]] as [Ponto, number, number, number, number][]) {
            estilhacos(ctx, onde, t - quando, { n, forca, abertura: 128, tamanho: 5.4, dura: 1, peso: 520, semente })
        }
        // The water that runs down the arms, in the butterfly.
        if (t > 2) for (const [i, p] of [u.maoP, u.maoL, u.cotoveloP].entries()) estilhacos(ctx, p, ((t * 1.7 + i * 0.3) % 1) * 0.5, { n: 7, forca: 60, abertura: 200, tamanho: 2.6, dura: 0.5, semente: i + 9 })
    },
}
