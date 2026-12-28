import { useEffect } from 'react'
import { tituloDaAba } from '../lib/metaPaginas'

/** Sets the document title and meta description of a page (SEO). */
export function usePageMeta(titulo: string, descricao: string, tituloCompleto?: string) {
    useEffect(() => {
        document.title = tituloDaAba({ titulo, descricao, tituloCompleto })
        let meta = document.querySelector<HTMLMetaElement>('meta[name="description"]')
        if (!meta) {
            meta = document.createElement('meta')
            meta.name = 'description'
            document.head.appendChild(meta)
        }
        meta.content = descricao
    }, [titulo, descricao, tituloCompleto])
}
