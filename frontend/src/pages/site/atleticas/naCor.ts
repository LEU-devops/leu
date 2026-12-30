import { escudosMonocromaticos } from '../../../data/atleticas'
import { textoSobre } from '../../../lib/contraste'
import type { Atletica } from '../../../types/site'

/**
 * How an atlética shows on its own colour: the background, the text that reads on it and the filter of the shield, for the
 * shields that would vanish there. A shield of a single colour is redrawn in the colour of the text. The others keep the
 * outline of their own drawing, with nothing round it: orange in the AAAFEE, purple in the AAAETA, thin black in the AAAKI.
 */
export function naCor({ sigla, paleta }: Atletica): { fundo: string; texto: string; claro: boolean; filtro?: string } {
    const fundo = paleta.primaria
    const texto = textoSobre(fundo)
    const claro = texto !== '#FFFFFF'
    const filtro = escudosMonocromaticos.has(sigla)
        ? claro ? 'brightness(0)' : 'brightness(0) invert(1)'
        : undefined
    return { fundo, texto, claro, filtro }
}
