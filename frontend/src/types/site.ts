/**
 * Types for the institutional site. They describe what the backend will send;
 * today the mocks in src/mocks follow the same shapes.
 */

/** ISO date (YYYY-MM-DD) or date-time string, as the API sends it. */
export type DataISO = string

export interface Imagem {
    url: string
    /** Alt text. Empty string only for decorative images. */
    alt: string
    /** Width / height, used to reserve space before the image loads. */
    proporcao?: number
    /** Lighter WebP copy of `url`; browsers that support it download this one and `url` stays as the fallback. */
    webp?: string
    /**
     * Other crops of the same photo for smaller screens (art direction). The browser picks the
     * first one whose larguraMax fits the screen; `url` is used above all of them.
     */
    variantes?: VarianteImagem[]
}

/** Photo of a carousel. */
export interface FotoGaleria extends Imagem {
    /** CSS object-position: what stays in view when the photo does not have the exact shape of its frame. */
    foco?: string
}

/** One crop of an image, used on screens up to `larguraMax` px wide. */
export interface VarianteImagem {
    larguraMax: number
    url: string
    proporcao?: number
}

/* ------------------------------------------------------------------ Atléticas */

export interface PaletaAtletica {
    primaria: string
    secundaria: string
    /** Text colour that reads on top of `primaria` and `gradiente`. */
    textoSobrePrimaria: string
    /** Any CSS gradient, e.g. "linear-gradient(135deg, #123 0%, #456 100%)". */
    gradiente: string
}

export interface Conquista {
    competicao: string
    modalidade: string
    /** e.g. "Campeã", "2º lugar". */
    colocacao: string
    ano: number
}

/** Max length of the "Sobre a atlética" text written by the atlética itself. */
export const LIMITE_SOBRE_ATLETICA = 600

/**
 * Fields an atlética edits on its own card (future edit screen). Everything else
 * (sigla, titles, conquests) is kept by the LEU.
 */
export interface FichaEditavelAtletica {
    nome: string
    /** Up to LIMITE_SOBRE_ATLETICA characters. */
    sobre: string
    escudo: Imagem | null
    paleta: PaletaAtletica
    instagram?: string | null
    /** Cheers page (store and events); the link only shows when there is one. */
    cheers?: string | null
    /** LinkedIn page; the link only shows when there is one. */
    linkedin?: string | null
    cursos: string[]
}

export interface Atletica extends FichaEditavelAtletica {
    /** Short code (e.g. "FEEC"); the URL uses siglaCompleta (/atleticas/AAAFEE), the short one still redirects. */
    sigla: string
    /** Full sigla, e.g. "AAAFEE". */
    siglaCompleta: string
    /** Year the atlética was founded. */
    anoFundacao?: number | null
    titulosCopaEngenharia: number | null
    titulosCopaBixo: number | null
    conquistas: Conquista[]
    /** Ids of the teams the atlética has (links to /times/:id). */
    timeIds: string[]
}

/* ---------------------------------------------------------------- Diretorias */

export interface MembroDiretoria {
    id: string
    /** Only nickname and course are ever shown, never the real name. */
    apelido: string
    /** Course without "Engenharia", e.g. "Elétrica". Shown as "Eng. Elétrica". null = not filled in. */
    curso: string | null
    foto?: Imagem | null
}

/** LEU boards are split in three groups (filters on the home page). Atléticas use 'diretoria'. */
export type GrupoDiretoria = 'diretoria' | 'diretoria_interna' | 'conselho'

export interface Diretoria {
    id: string
    /** Area name, e.g. "Presidência", "Esportes". */
    nome: string
    /** "LEU" for the league itself, or the atlética's sigla. */
    entidade: 'LEU' | string
    grupo: GrupoDiretoria
    /** Year of the gestão, e.g. 2027. */
    ano: number
    /** Display order inside the grid. */
    ordem: number
    membros: MembroDiretoria[]
}

/* --------------------------------------------------------------------- Times */

export type Naipe = 'masculino' | 'feminino' | 'misto'

export interface Treino {
    dias: string
    horario: string
    local: string
}

export interface ResultadoCompeticao {
    competicao: string
    /** e.g. "Campeão", "3º lugar". */
    resultado: string
    ano: number
}

/** A team's result: year, competition and placing (e.g. "Campeã"). */
export interface ConquistaTime {
    /** null = year unknown (listed last, without a year). */
    ano: number | null
    competicao: string
    colocacao: string
}

/** Company that sponsors a team. */
export interface PatrocinadorTime {
    nome: string
    /** Line of business, kept for reference: the site does not show it. */
    area: string
    /** Path of the logo (public/parceiros/times/<id>.webp); without one, only the name shows. */
    logo?: string
    /** Colour of the circle, #rrggbb: the logo's own background, or one it stands out on. White when missing. */
    fundo?: string
    /** Square image made as a profile picture: it fills the circle, with no inner margin. */
    preenche?: boolean
}

export interface Time {
    id: string
    modalidade: string
    naipe: Naipe
    foto?: Imagem | null
    /** Text about the team; empty = the page writes a default one. */
    sobre?: string
    conquistas?: ConquistaTime[]
    /** Cover image (4:1) of the team page; without one, a solid red. */
    capa?: string
    /** Instagram handle without the @ (the team link only shows when it is filled in). */
    instagram?: string
    /** Store page on Cheers (the icon only shows when it is filled in). */
    cheers?: string
    diretorModalidade?: { apelido: string; curso: string } | null
    tecnico?: string | null
    treinos: Treino[]
    /** Photos of the carousel in the team page; without any, the section is hidden. */
    fotos?: FotoGaleria[][]
    /** Sponsors of the team; without any, the section is hidden. */
    patrocinadores?: PatrocinadorTime[]
    competicoes: ResultadoCompeticao[]
    /** Where "Quero treinar" leads (form, WhatsApp group…). */
    linkTreinar?: string
    /** Where "Ver elenco" leads. */
    linkElenco?: string
}

/* ----------------------------------------------------------------- Parceiros */

export type CotaPatrocinio = 'master' | 'apoio'
export type CategoriaBeneficio = 'academia' | 'alimentacao' | 'saude' | 'bares' | 'servicos'
export type TipoOutroParceiro = 'projeto_social' | 'entidade' | 'iniciativa'

interface ParceiroBase {
    id: string
    nome: string
    logo: Imagem | null
}

export interface Patrocinador extends ParceiroBase {
    tipo: 'patrocinador'
    /** Not defined yet for the current sponsors; no tier badge is shown without it. */
    cota?: CotaPatrocinio
    /** Business segment, shown above the name (e.g. "Academia"). */
    segmento: string
    /** Background of the logo tile, chosen to suit the logo (a white logo needs a dark one). Defaults to white. */
    fundo?: string
    frase?: string
    /** Where it operates (address, city or "online"). */
    detalhe?: string
    site?: string
}

export interface ParceiroBeneficio extends ParceiroBase {
    tipo: 'beneficio'
    categoria: CategoriaBeneficio
    /** Discount for members, in %. */
    descontoPercentual: number | null
    endereco?: string
    site?: string
}

export interface OutroParceiro extends ParceiroBase {
    tipo: 'outro'
    tipoOutro: TipoOutroParceiro
    frase?: string
    link?: string
}

export type Parceiro = Patrocinador | ParceiroBeneficio | OutroParceiro

/** Sponsorship tiers offered to companies, with what each one gives back. */
export interface CotaOferta {
    id: CotaPatrocinio
    nome: string
    contrapartidas: string[]
}

export interface PropostaParceria {
    ano: number
    cotas: CotaOferta[]
    midiaKitUrl?: string
}

/* -------------------------------------------------------------------- Social */

/** Social balance of the year, by the LEU's Área de Social. */
export interface BalancoSocial {
    ano: number
    /** Kilograms of food collected. */
    alimentosKg: number
    roupasKg: number
    /** Liters of bottle caps recycled. */
    tampinhasL: number
    /** Liters of can tabs recycled. */
    lacresL: number
    doacoesSangue: number
    /** Items of hygiene kits donated. */
    kitsHigiene: number
    /** Children sponsored by the OPN (Operação Natal). */
    criancasApadrinhadas: number
    /** Social events held by the atléticas. */
    eventosSociais: number
    conquista: string
}

/* ---------------------------------------------------------- Institucional */

export type SlugEvento = 'jubileu' | 'copas' | 'tusca'

export interface Evento {
    slug: SlugEvento
    nome: string
    /** Next edition (start date). */
    proximaEdicao?: DataISO | null
    cidade?: string | null
    /** Copas: sigla of the current champion. */
    campeaAtual?: string | null
}

/** Reach numbers shown to partners. Atléticas count is computed from the data. */
export interface NumerosAlcance {
    alunos: number | null
    seguidoresInstagram: number | null
    pessoasTusca: number | null
}

export interface ContatosLeu {
    instagram: string
    email?: string
    endereco: string
    /** Contact of the Esportes board ("Falar com Esportes"). */
    esportes?: string
    /** Invite link of the supporters' group ("Entrar no grupo da torcida"). */
    grupoTorcida?: string
}

/** Photos that change each gestão (hero backgrounds, mascot). */
export interface ImagensSite {
    heroLeu: Imagem | null
    heroSocial: Imagem | null
    torcida: Imagem | null
}

/* ---------------------------------------------------------------- Usuários */

/**
 * Profile that comes from the backend. Each profile edits only what is its own:
 * a sócio edits their own data, an atlética director edits that atlética,
 * the LEU board edits the league content.
 */
export type PerfilUsuario = 'socio' | 'diretor_atletica' | 'diretoria_leu'

export interface Usuario {
    id: string
    apelido: string
    curso?: string
    perfis: PerfilUsuario[]
    /** Set for 'diretor_atletica': the atlética this person manages. */
    atleticaSigla?: string
    /** Edits the gestão of some entity: its presidency and secretaries, or the LEU's. */
    gerenciaGestao?: boolean
    /** Edits some entity itself (name, visual identity, site texts): its presidency and Marketing, or the LEU's. */
    gerenciaEntidade?: boolean
}
