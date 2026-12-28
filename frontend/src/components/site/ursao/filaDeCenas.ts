/** Draws the next picture of a scene. */
type Passo = (agora: number) => void

/** In ms: how much of each frame the scenes can take. The rest is for the scroll and the taps. */
const LIMITE = 6

/** The scenes that are playing; the first is the one that was drawn the longest ago. */
const fila: Passo[] = []
let quadro = 0

/** On a fast device every scene is drawn in every frame; on a slow one they take turns, and none of them holds the page. */
function rodada(agora: number) {
    quadro = requestAnimationFrame(rodada)
    const inicio = performance.now()
    for (let faltam = fila.length; faltam > 0 && performance.now() - inicio < LIMITE; faltam--) {
        const passo = fila.shift()!
        fila.push(passo)
        passo(agora)
    }
}

export function entrarNaFila(passo: Passo) {
    if (fila.push(passo) === 1) quadro = requestAnimationFrame(rodada)
}

export function sairDaFila(passo: Passo) {
    const lugar = fila.indexOf(passo)
    if (lugar < 0) return
    fila.splice(lugar, 1)
    if (!fila.length) cancelAnimationFrame(quadro)
}
