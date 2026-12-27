import { existsSync } from 'node:fs'
import type { Plugin } from 'vite'
import { textos } from './src/content/textos'
import eventos from './src/data/eventos.json'
import { metaDaAtletica, metaDoCampeonato, metaDoTime, nomesCampeonatos, tituloDaAba, type MetaPagina } from './src/lib/metaPaginas'
import { atleticasMock } from './src/mocks/atleticas'
import { timesMock } from './src/mocks/times'

const SITE = 'https://www.leu.app.br'

/** Every public page but the first, by its address. */
function paginas(): Record<string, MetaPagina> {
    const { atleticas, times, campeonatos, social, parceiros, contato, privacidade, cookies } = textos.paginas
    return {
        atleticas, times, campeonatos, social, parcerias: parceiros, contato, privacidade, cookies,
        ...Object.fromEntries(timesMock.map((t) => [`times/${t.id}`, metaDoTime(t)])),
        ...Object.fromEntries(atleticasMock.map((a) => [`atleticas/${a.siglaCompleta}`, metaDaAtletica(a)])),
        ...Object.fromEntries(eventos.campeonatos.map((c) => [`campeonatos/${c.slug}`, metaDoCampeonato(c.nome)])),
        ...Object.fromEntries(Object.entries(nomesCampeonatos).map(([slug, nome]) => [`campeonatos/${slug}`, metaDoCampeonato(nome)])),
    }
}

/** public/compartilhar/<address>.jpg, 1200 x 630; without one, the picture of the section; without that too, the one of the site. */
function foto(endereco: string): string {
    const opcoes = [`compartilhar/${endereco}.jpg`, `compartilhar/${endereco.split('/')[0]}.jpg`]
    return opcoes.find((o) => existsSync(new URL(`./public/${o}`, import.meta.url))) ?? 'og-leu.jpg'
}

const escapar = (texto: string) => texto.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')

function trocar(html: string, padrao: RegExp, novo: string): string {
    if (!padrao.test(html)) throw new Error(`index.html mudou: não achei ${padrao}`)
    return html.replace(padrao, () => novo)
}

/**
 * WhatsApp and the others that show the preview of a link do not run the site: they only read the HTML. So the build writes a
 * copy of index.html for each public page (compartilhar/<address>.html), the same but for the title, the text and the picture,
 * and vercel.json serves it at the address of the page. A page missing there opens as before, with the preview of the first page.
 */
export function paginasCompartilhadas(): Plugin {
    return {
        name: 'paginas-compartilhadas',
        apply: 'build',
        enforce: 'post',
        generateBundle(_, bundle) {
            const index = bundle['index.html']
            if (index?.type !== 'asset') throw new Error('index.html não está no build')
            const base = String(index.source)
            for (const [endereco, meta] of Object.entries(paginas())) {
                const titulo = escapar(tituloDaAba(meta))
                const descricao = escapar(meta.descricao)
                let html = trocar(base, /<title>[^<]*<\/title>/, `<title>${titulo}</title>`)
                html = trocar(html, /<meta\s+name="description"\s+content="[^"]*"\s*\/?>/, `<meta name="description" content="${descricao}" />`)
                html = trocar(html, /<meta\s+property="og:title"\s+content="[^"]*"\s*\/?>/, `<meta property="og:title" content="${titulo}" />\n    <meta property="og:url" content="${SITE}/${endereco}" />`)
                html = trocar(html, /<meta\s+property="og:description"\s+content="[^"]*"\s*\/?>/, `<meta property="og:description" content="${descricao}" />`)
                html = trocar(html, /<meta\s+property="og:image"\s+content="[^"]*"\s*\/?>/, `<meta property="og:image" content="${SITE}/${foto(endereco)}" />`)
                this.emitFile({ type: 'asset', fileName: `compartilhar/${endereco}.html`, source: html })
            }
        },
    }
}
