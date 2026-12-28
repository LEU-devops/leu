import { existsSync } from 'node:fs'
import type { Plugin, Rollup } from 'vite'
import { capaInicial } from './capasIniciais'
import { textos } from './src/content/textos'
import eventos from './src/data/eventos.json'
import { metaDaAtletica, metaDoCampeonato, metaDoTime, nomesCampeonatos, tituloDaAba, type MetaPagina } from './src/lib/metaPaginas'
import { atleticasMock } from './src/mocks/atleticas'
import { timesMock } from './src/mocks/times'

const SITE = 'https://www.leu.app.br'
/** The championships that the site shows (listarItensEventos): the others keep their address, but are not in the map of the site. */
const CAMPEONATOS_NO_MAPA = new Set([...Object.keys(nomesCampeonatos), 'tuc', 'ndu'])

/** Every public page, by its address; the home page is "". */
function paginas(): Record<string, MetaPagina> {
    const { leu, atleticas, times, campeonatos, social, parceiros, contato, privacidade, cookies } = textos.paginas
    return {
        '': leu, atleticas, times, campeonatos, social, parcerias: parceiros, contato, privacidade, cookies,
        ...Object.fromEntries(timesMock.map((t) => [`times/${t.id}`, metaDoTime(t)])),
        ...Object.fromEntries(atleticasMock.map((a) => [`atleticas/${a.siglaCompleta}`, metaDaAtletica(a)])),
        ...Object.fromEntries(eventos.campeonatos.map((c) => [`campeonatos/${c.slug}`, metaDoCampeonato(c.nome)])),
        ...Object.fromEntries(Object.entries(nomesCampeonatos).map(([slug, nome]) => [`campeonatos/${slug}`, metaDoCampeonato(nome)])),
    }
}

/** public/compartilhar/<address>.jpg, 1200 x 630; without one, the picture of the section; without that too, the one of the site. */
function foto(endereco: string): string {
    if (!endereco) return 'og-leu.jpg'
    const opcoes = [`compartilhar/${endereco}.jpg`, `compartilhar/${endereco.split('/')[0]}.jpg`]
    return opcoes.find((o) => existsSync(new URL(`./public/${o}`, import.meta.url))) ?? 'og-leu.jpg'
}

const escapar = (texto: string) => texto.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')

function trocar(html: string, padrao: RegExp, novo: string): string {
    if (!padrao.test(html)) throw new Error(`index.html mudou: não achei ${padrao}`)
    return html.replace(padrao, () => novo)
}

/** The file with the code of a page, which the browser would only ask for after starting the site; "" when it comes with the first file. */
function codigoDaPagina(endereco: string, bundle: Rollup.OutputBundle): string {
    const [secao, item] = endereco.split('/')
    const arquivo = { atleticas: 'AtleticasPage', times: 'TimesPage', campeonatos: item ? 'EventoPage' : 'EventosPage', social: 'SocialPage', parcerias: 'ParceirosPage', contato: 'ContatoPage' }[secao]
    if (!arquivo) return ''
    const partes = Object.values(bundle).filter((p) => p.type === 'chunk')
    const pagina = partes.find((p) => p.facadeModuleId?.endsWith(`/${arquivo}.tsx`))
    if (!pagina) throw new Error(`Não achei o código de ${arquivo}`)
    const doInicio = partes.find((p) => p.isEntry)
    const arquivos = [pagina.fileName, ...pagina.imports].filter((f) => f !== doInicio?.fileName && !doInicio?.imports.includes(f))
    return arquivos.map((f) => `\n    <link rel="modulepreload" crossorigin href="/${f}">`).join('')
}

/** Map of the site, for Google and the others: every public page, by its only address. */
function mapaDoSite(enderecos: string[]): string {
    const visiveis = enderecos.filter((e) => !e.startsWith('campeonatos/') || CAMPEONATOS_NO_MAPA.has(e.split('/')[1]))
    return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${visiveis.map((e) => `  <url><loc>${SITE}/${e}</loc></url>`).join('\n')}\n</urlset>\n`
}

/**
 * WhatsApp and the others that show the preview of a link do not run the site: they only read the HTML. So the build writes a
 * copy of index.html for each public page (compartilhar/<address>.html; inicio.html for the home page), the same but for the title,
 * the text, the picture, the official address (canonical) and the photo of its cover, and vercel.json serves it at the address of
 * the page. A page missing there opens as before, with the preview of the first page. It also writes the map of the site (sitemap.xml).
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
                html = trocar(html, /<meta\s+property="og:title"\s+content="[^"]*"\s*\/?>/, `<meta property="og:title" content="${titulo}" />\n    <link rel="canonical" href="${SITE}/${endereco}" />\n    <meta property="og:url" content="${SITE}/${endereco}" />`)
                html = trocar(html, /<meta\s+property="og:description"\s+content="[^"]*"\s*\/?>/, `<meta property="og:description" content="${descricao}" />`)
                html = trocar(html, /<meta\s+property="og:image"\s+content="[^"]*"\s*\/?>/, `<meta property="og:image" content="${SITE}/${foto(endereco)}" />`)
                const capa = capaInicial(endereco)
                for (const arquivo of capa.arquivos) if (!existsSync(new URL(`./public${arquivo}`, import.meta.url))) throw new Error(`Não achei a foto ${arquivo}, da capa de /${endereco}`)
                html = trocar(html, /<div id="root"><\/div>/, `<div id="root">${capa.html}</div>`)
                html = trocar(html, /\s*<\/head>/, `${codigoDaPagina(endereco, bundle)}\n  </head>`)
                this.emitFile({ type: 'asset', fileName: `compartilhar/${endereco || 'inicio'}.html`, source: html })
            }
            this.emitFile({ type: 'asset', fileName: 'sitemap.xml', source: mapaDoSite(Object.keys(paginas())) })
        },
    }
}
