import { edicoesDoEvento } from '../../../../data/historicoCampeoes'
import { nomeDaAtletica, siglaNasCopas } from '../dados'

/** One edition of the Copa Eng. `online`: held as Copa E-ngenharia (2020 and 2021). */
export interface EdicaoCopaEng { ano: number; codigo: string; online: boolean }

export interface CampeaCopaEng {
    codigo: string
    /** Site id, for the link and the shield. */
    id: string
    sigla: string
    /** Editions won, newest first. */
    vitorias: EdicaoCopaEng[]
}

/** Every edition with a champion, oldest first, the online ones included. */
export const edicoesCopaEng: EdicaoCopaEng[] = [...edicoesDoEvento('copa-eng'), ...edicoesDoEvento('copa-e-ng')]
    .map((e) => ({ ano: e.ano, codigo: e.podio[0], online: e.evento === 'copa-e-ng' }))
    .sort((a, b) => a.ano - b.ano)

const primeiro = edicoesCopaEng[0].ano
export const ultimaEdicao = edicoesCopaEng[edicoesCopaEng.length - 1]

/** Every year from the first edition to the last, with or without one. */
export const anosCopaEng = Array.from({ length: ultimaEdicao.ano - primeiro + 1 }, (_, i) => primeiro + i)
export const anosSemCopaEng = anosCopaEng.filter((ano) => !edicoesCopaEng.some((e) => e.ano === ano))

/** Champions by number of titles; in a tie, the one with the latest title comes first. */
export const campeasCopaEng: CampeaCopaEng[] = [...new Set(edicoesCopaEng.map((e) => e.codigo))]
    .map((codigo) => ({
        codigo,
        id: nomeDaAtletica(codigo),
        sigla: siglaNasCopas(nomeDaAtletica(codigo)),
        vitorias: edicoesCopaEng.filter((e) => e.codigo === codigo).reverse(),
    }))
    .sort((a, b) => b.vitorias.length - a.vitorias.length || b.vitorias[0].ano - a.vitorias[0].ano)

/** Fewest titles and smallest share of the editions for a run of an atlética to be worth telling. */
const MINIMO_DE_TITULOS = 3
const MINIMO_DE_DOMINIO = 0.75

interface Fase { sigla: string; de: number; ate: number; titulos: number; total: number }

/** Best run of an atlética: from one title to another, with the most titles and at least three quarters of the editions between them. */
function melhorFase({ codigo, sigla }: CampeaCopaEng): Fase | undefined {
    const posicoes = edicoesCopaEng.flatMap((e, i) => (e.codigo === codigo ? [i] : []))
    return posicoes
        .flatMap((de, i) => posicoes.slice(i).map((ate, j) => ({ sigla, de, ate, titulos: j + 1, total: ate - de + 1 })))
        .filter((f) => f.titulos >= MINIMO_DE_TITULOS && f.titulos / f.total >= MINIMO_DE_DOMINIO)
        .sort((a, b) => b.titulos - a.titulos)[0]
}

/** "A AAAFEA venceu 7 das 8 edições de 2003 a 2010. A AAAKI venceu 7 das 8 de 2012 a 2019. A AAAMEC venceu 3 das últimas 4.", from the editions. */
export const fraseDoRanking = campeasCopaEng
    .flatMap((c) => melhorFase(c) ?? [])
    .sort((a, b) => a.de - b.de)
    .map(({ sigla, de, ate, titulos, total }, i) => {
        const edicoes = i === 0 ? ' edições' : ''
        const quantas = titulos === total ? 'as' : `${titulos} das`
        return ate === edicoesCopaEng.length - 1
            ? `A ${sigla} venceu ${quantas} últimas ${total}${edicoes}.`
            : `A ${sigla} venceu ${quantas} ${total}${edicoes} de ${edicoesCopaEng[de].ano} a ${edicoesCopaEng[ate].ano}.`
    })
    .join(' ')
