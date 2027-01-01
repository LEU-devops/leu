/** What the person chooses for the bracket posts. Nothing here is sent to the server. */

/** `separados`: one image per modality. `carrossel`: the slides share one wide background, cut in equal parts. */
export type Modo = 'separados' | 'carrossel'
/** How the background fills an image of another proportion. */
export type Ajuste = 'cortar' | 'caber' | 'esticar'
export type Formato = 'imagem' | '4:5' | '3:4' | '1:1' | '9:16' | '16:9' | 'livre'
/** `lateral`: rounds from left to right. `lados`: both sides meet at the final. `vertical`: top and bottom meet at the final. */
export type Desenho = 'auto' | 'lateral' | 'lados' | 'vertical'
export type Alinhamento = 'left' | 'center' | 'right'
export type Logo = 'branca' | 'preta' | 'propria' | 'nenhuma'
/** The parts that can be moved in the preview. */
export type Parte = 'fundo' | 'titulo' | 'chave' | 'logo'

/** Offset from the default place, as a fraction of the image, and size (1 = default). */
export interface Lugar {
    x: number
    y: number
    tamanho: number
}

export interface Fonte {
    nome: string
    /** CSS font shorthand for a size in px. `forte` is the heavier cut, when the font has one. */
    css: (tamanho: number, forte: boolean) => string
}

export interface Medida {
    largura: number
    altura: number
}

export interface Estilo {
    modo: Modo
    formato: Formato
    livre: Medida
    /** Null until the person says what to do with a background of another proportion. */
    ajuste: Ajuste | null
    zoom: number
    /** Which part of the background shows when it does not fit: 0 = left/top, 1 = right/bottom. */
    focoX: number
    focoY: number
    /** What fills the gaps of `caber`. */
    sobra: 'desfoque' | 'cor'
    corFundo: string
    corPelicula: string
    /** 0 to 1, over the background image. */
    pelicula: number

    fonteTitulo: string
    fonteTexto: string
    maiusculas: boolean
    alinhamento: Alinhamento
    /** By modality code; the modality's name when missing. */
    titulos: Record<string, string>
    /** Null = the name of the edition. */
    subtitulo: string | null

    corTitulo: string
    corCaixa: string
    opacidadeCaixa: number
    corTexto: string
    corLinhas: string
    corDestaque: string
    corTextoDestaque: string
    /** 0 = square, 1 = fully rounded. */
    cantos: number

    desenho: Desenho
    escudos: boolean
    placares: boolean
    data: boolean
    local: boolean
    fases: boolean
    /** Team whose path is highlighted; null = none. */
    timeDestaque: number | null
    logo: Logo

    lugarTitulo: Lugar
    lugarChave: Lugar
    lugarLogo: Lugar
}

export const LUGAR_PADRAO: Lugar = { x: 0, y: 0, tamanho: 1 }

type Cores = Pick<Estilo, 'corTitulo' | 'corCaixa' | 'opacidadeCaixa' | 'corTexto' | 'corLinhas' | 'corDestaque' | 'corTextoDestaque'>

export const PALETAS: { nome: string; cores: Cores }[] = [
    { nome: 'Caixas claras', cores: { corTitulo: '#ffffff', corCaixa: '#ffffff', opacidadeCaixa: 0.95, corTexto: '#0a0a0a', corLinhas: '#ffffff', corDestaque: '#c10000', corTextoDestaque: '#ffffff' } },
    { nome: 'Caixas escuras', cores: { corTitulo: '#ffffff', corCaixa: '#0a0a0a', opacidadeCaixa: 0.75, corTexto: '#ffffff', corLinhas: '#ffffff', corDestaque: '#c10000', corTextoDestaque: '#ffffff' } },
    { nome: 'Caixas vermelhas', cores: { corTitulo: '#ffffff', corCaixa: '#c10000', opacidadeCaixa: 0.95, corTexto: '#ffffff', corLinhas: '#ffffff', corDestaque: '#ffffff', corTextoDestaque: '#c10000' } },
]

/** The site's own font, in its two widths. The uploaded ones are added to these. */
export const FONTES_DO_SITE: Fonte[] = [
    { nome: 'Archivo condensada', css: (px, forte) => `condensed ${forte ? 800 : 600} ${px}px Archivo` },
    { nome: 'Archivo', css: (px, forte) => `${forte ? 800 : 500} ${px}px Archivo` },
]

export const ESTILO_INICIAL: Estilo = {
    modo: 'separados',
    formato: '4:5',
    livre: { largura: 1080, altura: 1350 },
    ajuste: null,
    zoom: 1,
    focoX: 0.5,
    focoY: 0.5,
    sobra: 'desfoque',
    corFundo: '#0a0a0a',
    corPelicula: '#000000',
    pelicula: 0.45,
    fonteTitulo: FONTES_DO_SITE[0].nome,
    fonteTexto: FONTES_DO_SITE[1].nome,
    maiusculas: true,
    alinhamento: 'left',
    titulos: {},
    subtitulo: null,
    ...PALETAS[0].cores,
    cantos: 0,
    desenho: 'auto',
    escudos: true,
    placares: true,
    data: true,
    local: true,
    fases: true,
    timeDestaque: null,
    logo: 'branca',
    lugarTitulo: LUGAR_PADRAO,
    lugarChave: LUGAR_PADRAO,
    lugarLogo: LUGAR_PADRAO,
}

export const FORMATOS: { valor: Formato; rotulo: string; medida?: Medida }[] = [
    { valor: 'imagem', rotulo: 'Igual ao da imagem' },
    { valor: '4:5', rotulo: 'Post 4:5', medida: { largura: 1080, altura: 1350 } },
    { valor: '3:4', rotulo: 'Post 3:4', medida: { largura: 1080, altura: 1440 } },
    { valor: '1:1', rotulo: 'Quadrado 1:1', medida: { largura: 1080, altura: 1080 } },
    { valor: '9:16', rotulo: 'Story 9:16', medida: { largura: 1080, altura: 1920 } },
    { valor: '16:9', rotulo: 'Paisagem 16:9', medida: { largura: 1920, altura: 1080 } },
    { valor: 'livre', rotulo: 'Medida livre' },
]

/** Sides of the image, in px. The largest is also the limit of a canvas on iPhones (4096 x 4096). */
export const MENOR_LADO = 320
export const MAIOR_LADO = 4096
/** An image with the proportion of a small background still comes out sharp: the letters are drawn at this size. */
const LADO_NITIDO = 1080

/** Size of each image. `partes` is how many slides share the background. */
export function medidaDaArte(estilo: Estilo, fundo: Medida | null, partes: number): Medida {
    if (estilo.formato === 'livre') return estilo.livre
    const fixa = FORMATOS.find((f) => f.valor === estilo.formato)?.medida
    if (fixa) return fixa
    if (!fundo) return { largura: 1080, altura: 1350 }
    const largura = fundo.largura / partes
    const altura = fundo.altura
    const escala = Math.min(Math.max(1, LADO_NITIDO / Math.min(largura, altura)), MAIOR_LADO / Math.max(largura, altura))
    const lado = (px: number) => Math.max(MENOR_LADO, Math.round(px * escala))
    return { largura: lado(largura), altura: lado(altura) }
}

/** The background and the area it covers have different proportions, so it must be cut or scaled. */
export function proporcaoDiferente(fundo: Medida, arte: Medida, partes: number): boolean {
    const razao = (fundo.largura / fundo.altura) / ((arte.largura * partes) / arte.altura)
    return Math.abs(razao - 1) > 0.01
}
