import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { tituloDaAba } from '../lib/metaPaginas'

const SITE = 'https://www.leu.app.br'

/** The first element that `seletor` finds in the head, or a new one with those attributes. */
function noHead(seletor: string, tag: 'meta' | 'link', atributos: Record<string, string>): HTMLElement {
    const achado = document.head.querySelector<HTMLElement>(seletor)
    if (achado) return achado
    const novo = document.createElement(tag)
    for (const [nome, valor] of Object.entries(atributos)) novo.setAttribute(nome, valor)
    document.head.append(novo)
    return novo
}

/**
 * Sets the document title, the description and the official address of a page (SEO), as paginasCompartilhadas.ts writes them in the
 * HTML. `foraDaBusca`: a page that does not exist has no address, and Google is told to leave it out.
 */
export function usePageMeta(titulo: string, descricao: string, tituloCompleto?: string, foraDaBusca = false) {
    const { pathname } = useLocation()
    useEffect(() => {
        document.title = tituloDaAba({ titulo, descricao, tituloCompleto })
        noHead('meta[name="description"]', 'meta', { name: 'description' }).setAttribute('content', descricao)
    }, [titulo, descricao, tituloCompleto])

    useEffect(() => {
        if (foraDaBusca) {
            document.head.querySelector('link[rel="canonical"]')?.remove()
            const aviso = noHead('meta[name="robots"]', 'meta', { name: 'robots', content: 'noindex' })
            return () => aviso.remove()
        }
        noHead('link[rel="canonical"]', 'link', { rel: 'canonical' }).setAttribute('href', SITE + (pathname.replace(/\/+$/, '') || '/'))
    }, [pathname, foraDaBusca])
}
