/*
 * Justified text without big holes between the words. The browser fills one line at a time and leaves the hole for the next one;
 * here the breaks are chosen for the whole paragraph, together with a change in the space between the letters that is too small
 * to be seen. When that is not enough, the column of that paragraph gets a little narrower, to end where its words do. The words are never cut and the text does not change: a break is made by turning a space into a non-breaking one.
 * The justification itself is the class `texto-justificado` (styles/base.css).
 */

/** Space between letters to try, in em: from -0.02 to 0.02. */
const AJUSTES = Array.from({ length: 33 }, (_, i) => (i - 16) / 800)
/** From this width on, in em, a hole is seen: one of them costs more than a paragraph of smaller ones. */
const BURACO = 0.95
/** Space between two words, in em, that the column gets narrower to avoid; and how much narrower it may get. */
const ESPACO_LARGO = 0.66
const RECUO_MAXIMO = 0.1
/** Room for the rounding of the widths, in px. */
const FOLGA = 0.4
const NBSP = '\u00a0'
/** After a dash the browser may still break before a non-breaking space; the word joiner, which has no width, forbids it. */
const PRESO_AO_TRAVESSAO = '\u2060\u00a0'

interface Palavra {
    largura: number
    letras: number
    topo: number
    /** The space before the word: the text it is in and its position. */
    espaco?: { no: Text; i: number }
}

/** What was changed in each text, to undo before measuring again. */
const mudados = new WeakMap<Text, { antes: string; depois: string }>()

function textosDe(p: HTMLElement): Text[] {
    const nos: Text[] = []
    const busca = document.createTreeWalker(p, NodeFilter.SHOW_TEXT)
    for (let no = busca.nextNode(); no; no = busca.nextNode()) if (!no.parentElement?.closest('.sr-only')) nos.push(no as Text)
    return nos
}

/** The words of the paragraph as they are on screen, without the `escala` of a transform. What has no space in between ("**LEU**,") is one word. */
function lerPalavras(nos: Text[], escala: number): Palavra[] {
    const palavras: Palavra[] = []
    const trecho = document.createRange()
    let espaco: Palavra['espaco']
    let colada = false
    for (const no of nos) {
        for (const { 0: parte, index } of no.data.matchAll(/\s+|\S+/g)) {
            if (!parte.trim()) {
                colada = false
                espaco = parte === ' ' ? { no, i: index } : undefined
                continue
            }
            trecho.setStart(no, index)
            trecho.setEnd(no, index + parte.length)
            const caixa = trecho.getBoundingClientRect()
            const width = caixa.width / escala
            const meio = (caixa.top + caixa.height / 2) / escala
            const anterior = palavras.at(-1)
            if (colada && anterior) {
                anterior.largura += width
                anterior.letras += parte.length
            } else palavras.push({ largura: width, letras: parte.length, topo: meio, espaco })
            colada = true
        }
    }
    return palavras
}

/** How bad a line is, from what each of its spaces grows (`folga`) and what it already has (`espaco`), in em. */
function custoDaFolga(folga: number, espaco: number): number {
    return Math.max(0, folga) ** 3 + (folga + espaco > BURACO ? 1 + folga : 0)
}

/** The best breaks for one space between letters: the first word of each line, and how bad the holes are. */
function quebrar(larguras: number[], espaco: number, coluna: number, letra: number): { inicios: number[]; custo: number } {
    const n = larguras.length
    // custos[i]: the cheapest way to set the words from i to the end; proximo[i]: where its first line ends.
    const custos = new Array<number>(n + 1).fill(Infinity)
    const proximo = new Array<number>(n + 1).fill(n)
    custos[n] = 0
    for (let i = n - 1; i >= 0; i--) {
        let linha = -espaco
        for (let j = i; j < n; j++) {
            linha += espaco + larguras[j]
            if (linha > coluna - FOLGA && j > i) break
            // The last line is free, but a lone word in it looks like a mistake.
            const custo = j === n - 1
                ? (linha < coluna / 8 ? 0.1 : 0)
                : custoDaFolga((coluna - linha) / Math.max(j - i, 0.5) / letra, espaco / letra) + custos[j + 1]
            if (custo < custos[i]) {
                custos[i] = custo
                proximo[i] = j + 1
            }
        }
    }
    const inicios: number[] = []
    for (let i = 0; i < n; i = proximo[i]) inicios.push(i)
    return { inicios, custo: custos[0] }
}

/** The widest space between two words of the same line, in em. */
function maiorEspaco({ inicios, larguras, espaco }: Quebras, coluna: number, letra: number): number {
    let maior = 0
    for (let l = 0; l + 1 < inicios.length; l++) {
        const linha = larguras.slice(inicios[l], inicios[l + 1])
        if (linha.length > 1) maior = Math.max(maior, (coluna - linha.reduce((a, b) => a + b, 0)) / (linha.length - 1) / letra)
        // A word alone in its line does not have a space, but the hole is there.
        else maior = Math.max(maior, (coluna - linha[0] + espaco) / letra)
    }
    return maior
}

interface Quebras { ajuste: number; custo: number; inicios: number[]; larguras: number[]; espaco: number }

/** The canvas that measures a normal space. */
let regua: CanvasRenderingContext2D | null | undefined

/** What the screen says about a paragraph, before anything changes in it. */
interface Medida { p: HTMLElement; palavras: Palavra[]; letra: number; largura: number; espacoNormal: number }

/** Puts the paragraph back as the page wrote it. */
function desfazer(p: HTMLElement): Text[] {
    p.style.letterSpacing = ''
    p.style.paddingInlineEnd = ''
    const nos = textosDe(p)
    for (const no of nos) {
        const mudado = mudados.get(no)
        if (mudado?.depois === no.data) no.data = mudado.antes
    }
    return nos
}

/** Only reads. Nothing to do in a paragraph with one line. */
function medir(p: HTMLElement, nos: Text[]): Medida | undefined {
    const palavras = lerPalavras(nos, p.getBoundingClientRect().width / p.offsetWidth || 1)
    const estilo = getComputedStyle(p)
    const letra = parseFloat(estilo.fontSize)
    const linhas = palavras.filter((palavra, i) => i === 0 || palavra.topo - palavras[i - 1].topo > letra / 2).length
    if (linhas < 2) return undefined
    regua ??= document.createElement('canvas').getContext('2d')
    if (regua) regua.font = `${estilo.fontWeight} ${estilo.fontSize} ${estilo.fontFamily}`
    return { p, palavras, letra, largura: parseFloat(estilo.width), espacoNormal: regua?.measureText(' ').width ?? letra / 4 }
}

/** Only writes: the breaks and the space between the letters that leave the smallest holes. */
function ajustar({ p, palavras, letra, largura: larguraToda, espacoNormal }: Medida) {
    const quebrarEm = (largura: number): Quebras => {
        let melhor: Quebras = { ajuste: 0, custo: Infinity, inicios: [], larguras: [], espaco: espacoNormal }
        for (const ajuste of AJUSTES) {
            const larguras = palavras.map(({ largura: l, letras }) => l + letras * ajuste * letra)
            const espaco = espacoNormal + ajuste * letra
            const { inicios, custo } = quebrar(larguras, espaco, largura, letra)
            if (inicios.length < 2) continue
            const total = custo + Math.abs(ajuste) * 5
            if (total < melhor.custo) melhor = { ajuste, custo: total, inicios, larguras, espaco }
        }
        return melhor
    }

    let coluna = larguraToda
    let melhor = quebrarEm(coluna)
    let pior = maiorEspaco(melhor, coluna, letra)
    for (let recuo = 0.01; pior > ESPACO_LARGO && recuo <= RECUO_MAXIMO + 0.001; recuo += 0.01) {
        const largura = larguraToda * (1 - recuo)
        const outra = quebrarEm(largura)
        const espaco = maiorEspaco(outra, largura, letra)
        if (outra.inicios.length > 1 && espaco < pior - 0.04) [coluna, melhor, pior] = [largura, outra, espaco]
    }
    if (coluna < larguraToda) p.style.paddingInlineEnd = `${larguraToda - coluna}px`

    if (melhor.ajuste) p.style.letterSpacing = `${melhor.ajuste}em`

    // Where the first word of a line would still fit in the line before, it is tied to the next ones until it does not.
    const presos = new Map<Text, number[]>()
    melhor.inicios.forEach((inicio, linha) => {
        if (linha === 0) return
        const { larguras, espaco } = melhor
        let ocupado = -espaco
        for (let i = melhor.inicios[linha - 1]; i <= inicio; i++) ocupado += espaco + larguras[i]
        const fim = melhor.inicios[linha + 1] ?? palavras.length
        for (let i = inicio + 1; i < fim && ocupado <= coluna + FOLGA; i++) {
            const lugar = palavras[i].espaco
            if (!lugar) break
            presos.set(lugar.no, [...(presos.get(lugar.no) ?? []), lugar.i])
            ocupado += espaco + larguras[i]
        }
    })
    for (const [no, lugares] of presos) {
        const antes = no.data
        const depois = [...antes].length === antes.length
            ? antes.split('').map((letraDoTexto, i) => (!lugares.includes(i) ? letraDoTexto : /[–—-]/.test(antes[i - 1] ?? '') ? PRESO_AO_TRAVESSAO : NBSP)).join('')
            : antes
        mudados.set(no, { antes, depois })
        no.data = depois
    }
}

/**
 * Justifies the paragraphs, each with its own breaks. All of them together: first everything is undone, then everything is
 * measured, and only then written. One at a time, each change would make the browser arrange the whole page again for the next measure.
 */
export function justificar(paragrafos: HTMLElement[]) {
    const textos = paragrafos.map(desfazer)
    const medidas = paragrafos.map((p, i) => medir(p, textos[i]))
    for (const medida of medidas) if (medida) ajustar(medida)
}
