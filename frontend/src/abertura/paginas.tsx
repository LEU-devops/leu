/**
 * Only for the build (paginasCompartilhadas.ts, at the root of the frontend): writes the opening of each public page, the menu and
 * the cover, with the very components of the site, to go inside the HTML of the page. The visitor sees both before the code of
 * the site arrives, and the site then puts itself in their place (lib/capaInicial.ts).
 */
import type { ReactNode } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { StaticRouter } from 'react-router-dom'
import { AuthProvider } from '../auth/AuthContext'
import Header from '../components/site/Header'
import Capas from './Capas'
import { chegarDados, usarTela, type Tela } from './hooks'

/** Every kind of screen, without gaps: the layouts of the covers and of the menu only change from one to another. */
const telas: { media: string; exemplo: Tela }[] = [
    { media: '(max-width:767.98px) and (orientation:portrait)', exemplo: { largura: 390, altura: 844 } },
    { media: '(min-width:768px) and (max-width:1199.98px) and (orientation:portrait)', exemplo: { largura: 820, altura: 1180 } },
    { media: '(min-width:1200px) and (orientation:portrait)', exemplo: { largura: 1300, altura: 1600 } },
    { media: '(max-width:959.98px) and (orientation:landscape)', exemplo: { largura: 844, altura: 390 } },
    { media: '(min-width:960px) and (max-width:1199.98px) and (orientation:landscape)', exemplo: { largura: 1100, altura: 700 } },
    { media: '(min-width:1200px) and (max-width:1279.98px) and (orientation:landscape)', exemplo: { largura: 1240, altura: 700 } },
    { media: '(min-width:1280px) and (orientation:landscape)', exemplo: { largura: 1440, altura: 900 } },
]

/** An image of nothing, for the screens that a layout is not for: a hidden photo would be downloaded all the same. */
const NADA = 'data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw=='

async function escrever(endereco: string, tela: Tela, conteudo: ReactNode): Promise<string> {
    for (let vez = 0; vez < 5; vez++) {
        usarTela(tela)
        const html = renderToStaticMarkup(<StaticRouter location={`/${endereco}`}><AuthProvider>{conteudo}</AuthProvider></StaticRouter>)
        if (!await chegarDados()) return html
    }
    throw new Error('a página pede dados sem parar')
}

/** The first block of the page, its cover: everything after it is below the screen. */
function primeiroBloco(html: string): string {
    const inicio = /<(header|section)\b/.exec(html)
    const fim = inicio ? html.indexOf(`</${inicio[1]}>`, inicio.index) : -1
    if (!inicio || fim < 0) throw new Error('não achei a capa')
    const bloco = html.slice(inicio.index, fim + inicio[1].length + 3)
    if (bloco.indexOf(`<${inicio[1]}`, 1) > 0) throw new Error('a capa tem um bloco igual dentro dela')
    return bloco
}

/** One copy for each layout, shown by the CSS on its screens. The screens with the same HTML share a copy. */
async function porTela(nome: string, escreverPara: (tela: Tela) => Promise<string>): Promise<string> {
    const copias = new Map<string, string[]>()
    for (const { media, exemplo } of telas) {
        const html = await escreverPara(exemplo)
        copias.set(html, [...(copias.get(html) ?? []), media])
    }
    if (copias.size === 1) return [...copias.keys()][0]
    return [...copias].map(([html, medias], i) => {
        const media = medias.join(',')
        const soNela = html.replace(/<picture\b[\s\S]*?<\/picture>|<img\b[^>]*>/g, (foto) => (foto.includes('fetchPriority="high"') ? fotoSoEm(medias, foto) : foto))
        return `<style>.${nome}-${i}{display:none}@media ${media}{.${nome}-${i}{display:contents}}</style><div class="${nome}-${i}">${soNela}</div>`
    }).join('')
}

/** The photo of a cover, an <img> alone or in its <picture>, downloaded only on those screens. */
function fotoSoEm(medias: string[], foto: string): string {
    const img = /<img\b[^>]*>/.exec(foto)![0]
    const endereco = / src="([^"]+)"/.exec(img)![1]
    const fontes = (foto.match(/<source\b[^>]*>/g) ?? []).map((fonte) => {
        const regra = / media="([^"]+)"/.exec(fonte)?.[1]
        return fonte.replace(/ media="[^"]+"/, '').replace('<source', `<source media="${medias.map((m) => (regra ? `${m} and ${regra}` : m)).join(',')}"`)
    })
    return `<picture class="contents">${fontes.join('')}<source media="${medias.join(',')}" srcSet="${endereco}"/>${img.replace(endereco, NADA)}</picture>`
}

/** The HTML of the opening of a page, by its address ("" is the home page). The boxes are the ones of layouts/SiteLayout.tsx. */
export async function abertura(endereco: string): Promise<string> {
    const menu = await porTela('menu', (tela) => escrever(endereco, tela, <Header />))
    const capa = await porTela('capa', async (tela) => primeiroBloco(await escrever(endereco, tela, <Capas />)))
    return `<div class="site flex min-h-screen flex-col">${menu}<main class="min-h-svh flex-1"><div class="min-h-svh" data-abertura>${capa}</div></main></div>`
}
