import { useEffect } from 'react'
import { textos } from '../content/textos'

const SUFIXO = 'LEU - Liga das Engenharias da Unicamp'

/** Sets the document title and meta description of a page (SEO). */
export function usePageMeta(titulo: string, descricao: string, tituloCompleto?: string) {
    useEffect(() => {
        document.title = tituloCompleto ?? (titulo === textos.paginas.leu.titulo ? titulo : `${titulo} | ${SUFIXO}`)
        let meta = document.querySelector<HTMLMetaElement>('meta[name="description"]')
        if (!meta) {
            meta = document.createElement('meta')
            meta.name = 'description'
            document.head.appendChild(meta)
        }
        meta.content = descricao
    }, [titulo, descricao, tituloCompleto])
}
