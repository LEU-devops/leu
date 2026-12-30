import { existsSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { createServer, type Plugin, type Rollup } from 'vite'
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
    const { leu, atleticas, times, campeonatos, social, parceiros, championsLeugue, contato, privacidade, cookies } = textos.paginas
    return {
        '': leu, atleticas, times, campeonatos, social, parcerias: parceiros, 'champions-leugue': championsLeugue, contato, privacidade, cookies,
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

const partes = (bundle: Rollup.OutputBundle) => Object.values(bundle).filter((p) => p.type === 'chunk')

/** The page of the game: everybody who opens it sees the nine buttons and plays, so both the pictures and the code of the match come with it. */
const JOGO = 'champions-leugue'
const botoes = atleticasMock.map((a) => `/logos/botoes/${a.siglaCompleta}.webp`).filter((b) => existsSync(new URL(`./public${b}`, import.meta.url)))

/** The files with the code of a page, which the browser would only ask for after starting the site; none when it comes with the first file. */
function codigoDaPagina(endereco: string, bundle: Rollup.OutputBundle, inicio: Rollup.OutputChunk): string[] {
    const [secao, item] = endereco.split('/')
    const arquivo = { atleticas: 'AtleticasPage', times: 'TimesPage', campeonatos: item ? 'EventoPage' : 'EventosPage', social: 'SocialPage', parcerias: 'ParceirosPage', 'champions-leugue': 'ChampionsLeuguePage', contato: 'ContatoPage' }[secao]
    if (!arquivo) return []
    const arquivos = [arquivo, ...(endereco === JOGO ? ['botao/Partida'] : [])].flatMap((nome) => {
        const pagina = partes(bundle).find((p) => p.facadeModuleId?.endsWith(`/${nome}.tsx`))
        if (!pagina) throw new Error(`Não achei o código de ${nome}`)
        return [pagina.fileName, ...pagina.imports]
    })
    return [...new Set(arquivos)].filter((f) => f !== inicio.fileName && !inicio.imports.includes(f)).map((f) => `/${f}`)
}

/** The hooks that need a browser, and the ones that take their place while the build writes the opening of the pages. */
const semNavegador = /\/src\/hooks\/(useAsync|useMediaQuery|useJustificado)\.ts$/

/** Runs src/abertura/paginas.tsx, which writes the menu and the cover of each page as HTML, with the components of the site. */
async function escreverAberturas(enderecos: string[], avisar: (texto: string) => void): Promise<Record<string, string>> {
    const raiz = fileURLToPath(new URL('.', import.meta.url))
    const vite = await createServer({
        root: raiz,
        configFile: false,
        logLevel: 'error',
        appType: 'custom',
        cacheDir: 'node_modules/.vite-abertura',
        optimizeDeps: { noDiscovery: true },
        server: { middlewareMode: true, hmr: false, ws: false, watch: null },
        plugins: [{
            name: 'sem-navegador',
            enforce: 'pre',
            async resolveId(origem, quem, opcoes) {
                const achado = await this.resolve(origem, quem, { ...opcoes, skipSelf: true })
                return achado && semNavegador.test(achado.id) ? this.resolve('/src/abertura/hooks.ts') : achado
            },
        }],
    })
    const prontas: Record<string, string> = {}
    try {
        const { abertura } = await vite.ssrLoadModule('/src/abertura/paginas.tsx') as { abertura: (endereco: string) => Promise<string> }
        for (const endereco of enderecos) {
            // Without it, the page still opens, only later: not a reason to stop the site from being published.
            try { prontas[endereco] = await abertura(endereco) } catch (erro) { avisar(`/${endereco} vai sem a abertura pronta: ${erro}`) }
        }
    } catch (erro) {
        avisar(`As páginas vão sem a abertura pronta: ${erro}`)
    } finally {
        await vite.close()
    }
    return prontas
}

/** The photos of a cover have to exist: a wrong name would only show as an empty cover. */
function conferirFotos(endereco: string, html: string) {
    for (const [, arquivo] of html.matchAll(/ src(?:Set)?="(\/[^" ]+)/g)) {
        if (!existsSync(new URL(`./public${arquivo}`, import.meta.url))) throw new Error(`Não achei ${arquivo}, da abertura de /${endereco}`)
    }
}

/** Map of the site, for Google and the others: every public page, by its only address. */
function mapaDoSite(enderecos: string[]): string {
    const visiveis = enderecos.filter((e) => !e.startsWith('campeonatos/') || CAMPEONATOS_NO_MAPA.has(e.split('/')[1]))
    return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${visiveis.map((e) => `  <url><loc>${SITE}/${e}</loc></url>`).join('\n')}\n</urlset>\n`
}

/** Who the site belongs to, for Google (JSON-LD), only in the home page. It is data, not a script: the CSP does not block it. */
function dadosDaLiga(): string {
    const { fundacao, endereco, cidade, cep, redes } = textos.liga
    const [addressLocality, addressRegion] = cidade.split(', ')
    const nomes = { name: 'LEU', alternateName: ['LEU Unicamp', 'Liga das Engenharias da Unicamp', 'leu.app.br'], url: `${SITE}/` }
    const dados = {
        '@context': 'https://schema.org',
        '@graph': [
            { '@type': 'WebSite', ...nomes },
            {
                '@type': 'SportsOrganization',
                ...nomes,
                logo: `${SITE}/icon-512.png`,
                foundingDate: fundacao,
                address: { '@type': 'PostalAddress', streetAddress: endereco, addressLocality, addressRegion, postalCode: cep, addressCountry: 'BR' },
                sameAs: Object.values(redes),
            },
        ],
    }
    // A "<" in a text could close the block before its end.
    return `<script type="application/ld+json">${JSON.stringify(dados).replace(/</g, '\\u003c')}</script>`
}

/**
 * WhatsApp and the others that show the preview of a link do not run the site: they only read the HTML. So the build writes a
 * copy of index.html for each public page (compartilhar/<address>.html; inicio.html for the home page), the same but for the title,
 * the text, the picture, the official address (canonical) and its opening, already written (src/abertura), and vercel.json serves it at
 * the address of the page. In a page with a photo on the cover, the code of the site waits for it (src/abertura/comeco.ts). A page missing
 * there opens as before, with the preview of the first page. It also writes the map of the site (sitemap.xml).
 */
export function paginasCompartilhadas(): Plugin {
    return {
        name: 'paginas-compartilhadas',
        apply: 'build',
        enforce: 'post',
        buildStart() {
            this.emitFile({ type: 'chunk', id: 'src/abertura/comeco.ts', name: 'comeco' })
        },
        async generateBundle(_, bundle) {
            const index = bundle['index.html']
            if (index?.type !== 'asset') throw new Error('index.html não está no build')
            const base = String(index.source)
            const inicio = partes(bundle).find((p) => p.facadeModuleId?.endsWith('/index.html'))
            const comeco = partes(bundle).find((p) => p.facadeModuleId?.endsWith('/comeco.ts'))
            if (!inicio || !comeco) throw new Error('Não achei o código do início do site')
            const aberturas = await escreverAberturas(Object.keys(paginas()), (texto) => this.warn(texto))
            for (const [endereco, meta] of Object.entries(paginas())) {
                const titulo = escapar(tituloDaAba(meta))
                const descricao = escapar(meta.descricao)
                let html = trocar(base, /<title>[^<]*<\/title>/, `<title>${titulo}</title>`)
                html = trocar(html, /<meta\s+name="description"\s+content="[^"]*"\s*\/?>/, `<meta name="description" content="${descricao}" />`)
                html = trocar(html, /<meta\s+property="og:title"\s+content="[^"]*"\s*\/?>/, `<meta property="og:title" content="${titulo}" />\n    <link rel="canonical" href="${SITE}/${endereco}" />\n    <meta property="og:url" content="${SITE}/${endereco}" />`)
                html = trocar(html, /<meta\s+property="og:description"\s+content="[^"]*"\s*\/?>/, `<meta property="og:description" content="${descricao}" />`)
                html = trocar(html, /<meta\s+property="og:image"\s+content="[^"]*"\s*\/?>/, `<meta property="og:image" content="${SITE}/${foto(endereco)}" />`)
                const abertura = aberturas[endereco] ?? ''
                conferirFotos(endereco, abertura)
                html = trocar(html, /<div id="root"><\/div>/, `<div id="root">${abertura}</div>`)
                const codigo = codigoDaPagina(endereco, bundle, inicio)
                if (/<img[^>]*fetchPriority="high"/.test(abertura)) {
                    html = html.replace(/\s*<link rel="modulepreload"[^>]*>/g, '')
                    html = trocar(html, /<script type="module"[^>]*><\/script>/, `<script type="module" crossorigin src="/${comeco.fileName}" data-codigo="${[`/${inicio.fileName}`, ...inicio.imports.map((f) => `/${f}`), ...codigo].join(' ')}"></script>`)
                } else {
                    html = trocar(html, /\s*<\/head>/, `${codigo.map((f) => `\n    <link rel="modulepreload" crossorigin href="${f}">`).join('')}\n  </head>`)
                }
                if (endereco === JOGO) html = trocar(html, /\s*<\/head>/, `${botoes.map((b) => `\n    <link rel="preload" as="image" fetchpriority="low" href="${b}">`).join('')}\n  </head>`)
                if (!endereco) html = trocar(html, /\s*<\/head>/, `\n    ${dadosDaLiga()}\n  </head>`)
                this.emitFile({ type: 'asset', fileName: `compartilhar/${endereco || 'inicio'}.html`, source: html })
            }
            this.emitFile({ type: 'asset', fileName: 'sitemap.xml', source: mapaDoSite(Object.keys(paginas())) })
        },
    }
}
