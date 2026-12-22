import { useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { ehTitulo } from '../../../lib/conquistas'
import { FONTE_PAGINA } from './dados'

/** Logo of an event (public/eventos/<slug>.webp); renders nothing when the file is missing. */
export function LogoEvento({ src, tamanho }: { src?: string; tamanho: number }) {
    const [falhou, setFalhou] = useState(false)
    if (!src || falhou) return null
    return <img src={src} alt="" width={tamanho} height={tamanho} className="shrink-0 rounded-md object-contain" style={{ width: tamanho, height: tamanho }} onError={() => setFalhou(true)} />
}

/** Common top of an event page: back link, logo, name and optional organiser. */
export function CabecalhoEvento({ nome, logo, organizacao }: { nome: string; logo?: string; organizacao?: string }) {
    return (
        <header className="mb-8">
            <Link to="/eventos" className="mb-4 inline-flex min-h-(--tap-min) items-center gap-2 font-semibold hover:text-[#C10000]">← Voltar para os eventos</Link>
            <div className="flex items-center gap-5">
                <LogoEvento src={logo} tamanho={96} />
                <div className="min-w-0">
                    <h1 className="m-0 text-[length:clamp(2rem,6vw,3rem)] leading-none">{nome}</h1>
                    {organizacao && <p className="m-0 mt-2 text-[#4D483F]">{organizacao}</p>}
                </div>
            </div>
        </header>
    )
}

/** "Como funciona": the text of the event (comoFunciona in eventos.json), at a readable line length. */
export function ComoFunciona({ texto, children }: { texto: string; children?: ReactNode }) {
    return (
        <Secao titulo="Como funciona" id="como-funciona">
            <p className="m-0 max-w-[65ch] leading-[1.7]">{texto}</p>
            {children}
        </Secao>
    )
}

export function Secao({ titulo, id, children }: { titulo: string; id: string; children: ReactNode }) {
    return (
        <section className="border-t border-leu-gray-200 py-8" aria-labelledby={id}>
            <h2 id={id} className="m-0 mb-4 text-(length:--text-h3)">{titulo}</h2>
            {children}
        </section>
    )
}

export function RodapeFonte() {
    return <p className="m-0 border-t border-leu-gray-200 pt-6 text-sm text-[#4D483F]">{FONTE_PAGINA}</p>
}

/** Placing text: red for titles, neutral for the rest. */
export function Colocacao({ texto }: { texto: string }) {
    return <span className={ehTitulo(texto) ? 'font-bold text-[#C10000]' : 'text-[#4D483F]'}>{texto}</span>
}

export function Ano({ ano }: { ano: number | null }) {
    return ano === null ? <span className="text-[#4D483F]">Ano não informado</span> : <span className="num">{ano}</span>
}

export const paginaEvento = 'container-site py-8 sm:py-12'
