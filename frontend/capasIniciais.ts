import { capaCelular, capasTimes, tamanhoCapa } from './src/data/capasTimes'
import { capasEventos } from './src/data/capasEventos'
import { celularEmPe, emPe } from './src/lib/telas'

/** The cover photo that a page opens with: the same files, for the same screens, as the cover of the page itself. */
interface CapaInicial {
    /** From the first that matches; the last one, without `media`, is for all the others. */
    fontes: { url: string; media?: string }[]
    /** Screens where the photo takes the whole width from the top of the page, so that it can be shown before the site: the others only get it sooner. */
    aVista?: string
    /** How far up the photo goes on upright tablets, as on the page. */
    sobe?: string
}

const emPeOuDeitada = (vertical: string, deitada: string, sobe?: string): CapaInicial => ({ fontes: [{ url: vertical, media: emPe }, { url: deitada }], aVista: emPe, sobe })
const retrato = '(orientation: portrait)'

/** The first cover of each page, by its address ("" is the home page). A page that changes its cover changes here too. */
const capas: Record<string, CapaInicial> = {
    '': emPeOuDeitada('/capa-mobile.webp', '/capa.webp'),
    atleticas: { fontes: [{ url: '/atleticas/capas/atleticas-em-pe.webp', media: celularEmPe }, { url: '/atleticas/capas/atleticas-tablet.webp', media: emPe }, { url: '/atleticas/capas/atleticas.webp' }], aVista: emPe },
    times: emPeOuDeitada('/fotos/hero-times-beisebol-em-pe.webp', '/fotos/hero-times-beisebol-largo.webp', '-25vw'),
    campeonatos: emPeOuDeitada('/eventos/capas/campeonatos-em-pe.webp', '/eventos/capas/campeonatos.webp'),
    social: { fontes: [{ url: '/fotos/social-grupo-em-pe.webp', media: emPe }, { url: '/fotos/social-grupo-celular.webp', media: '(max-width: 959px)' }, { url: '/fotos/social-grupo.webp' }], aVista: emPe, sobe: '-20vw' },
    parcerias: { fontes: [{ url: '/fotos/parcerias-celular.webp', media: celularEmPe }, { url: '/fotos/parcerias.webp' }], aVista: emPe },
    ...Object.fromEntries(Object.entries(capasTimes).map(([id, url]) => [`times/${id}`, { fontes: [...(tamanhoCapa(id).emPe ? [{ url: capaCelular(url), media: retrato }] : []), { url }], aVista: retrato }])),
    ...Object.fromEntries(Object.entries(capasEventos).map(([slug, { url }]) => [`campeonatos/${slug}`, { fontes: [{ url: capaCelular(url), media: retrato }, { url }], aVista: retrato }])),
}

/**
 * The photo of the cover, written in the HTML of the page: the browser asks for it at once, without waiting for the site, and on
 * phones and tablets held upright it is already in its place. The site keeps it until the page is ready (CapaInicial.tsx).
 */
export function capaInicial(endereco: string): { html: string; arquivos: string[] } {
    const capa = capas[endereco]
    if (!capa) return { html: '', arquivos: [] }
    const { fontes, aVista = emPe, sobe } = capa
    const css = `.capa-inicial{display:none;overflow:hidden;max-height:100svh;background:#0a0a0a}.capa-inicial img{display:block;width:100%;height:auto}@media ${aVista}{.capa-inicial{display:block}}${sobe ? `@media (min-width:768px){.capa-inicial img{margin-top:${sobe}}}` : ''}`
    const comMedia = fontes.slice(0, -1).map(({ url, media }) => `<source media="${media}" srcset="${url}">`).join('')
    return {
        html: `<style>${css}</style><div class="capa-inicial" aria-hidden="true"><picture>${comMedia}<img src="${fontes[fontes.length - 1].url}" alt="" fetchpriority="high" decoding="sync"></picture></div>`,
        arquivos: fontes.map(({ url }) => url),
    }
}
