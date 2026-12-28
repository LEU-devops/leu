import { useState, type ReactNode } from 'react'
import { lerCapaInicial } from '../../lib/capaInicial'

/** Keeps the cover that came with the HTML on the screen while its page and the data of it are loading, in the place where the real one will be. `senao`: what to show on a page that came without one. */
export default function CapaInicial({ senao }: { senao?: ReactNode }) {
    const [html] = useState(lerCapaInicial)
    return html ? <div dangerouslySetInnerHTML={{ __html: html }} /> : senao
}
