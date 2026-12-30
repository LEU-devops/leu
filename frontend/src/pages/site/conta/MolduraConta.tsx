import { useEffect, useRef, type ReactNode } from 'react'
import { BotaoSimbolo } from '../../../components/site/patada/SimboloLeu'
import TextoLongo from '../../../components/site/TextoLongo'
import { textos } from '../../../content/textos'

const { usos } = textos.conta

/** Red block with the symbol of the LEU, whose paw rips the screen, and what goes under it. */
export function BlocoDaLeu({ titulo, children }: { titulo: string; children: ReactNode }) {
    return (
        <aside aria-labelledby="bloco-da-leu" className="flex flex-col justify-between gap-8 rounded-campo bg-leu-red p-6 sm:p-8 lado-a-lado:order-first">
            <BotaoSimbolo cor="branco" className="w-[clamp(128px,17vw,232px)] [@media(max-height:720px)]:lado-a-lado:w-[clamp(96px,10vw,136px)]" />
            <div>
                <h2 id="bloco-da-leu" className="m-0 max-w-[14ch] text-[32px] text-balance leu-md:text-[clamp(32px,3.2vw,44px)]">{titulo}</h2>
                {children}
            </div>
        </aside>
    )
}

/** Who the account is for. The same block stands beside every form. */
function ParaQueServe() {
    return (
        <BlocoDaLeu titulo={usos.titulo}>
            <dl className="m-0 mt-5">
                {usos.itens.map((u) => (
                    <div key={u.nome} className="grid grid-cols-[5.75rem_minmax(0,1fr)] gap-x-4 sm:grid-cols-[7.5rem_minmax(0,1fr)] border-t border-leu-paper/35 py-2.5 last:pb-0">
                        <dt className="font-bold">{u.nome}</dt>
                        <dd className="m-0 leading-snug">{u.texto}</dd>
                    </div>
                ))}
            </dl>
        </BlocoDaLeu>
    )
}

/**
 * The account pages, on black down to the footer, in two halves like the Contato: the red block of the LEU and the form. Upright
 * phones and tablets show the form first. The header is transparent at the top (data-capa).
 */
export default function MolduraConta({ titulo, texto, lado = <ParaQueServe />, children }: { titulo: string; texto?: string; lado?: ReactNode; children: ReactNode }) {
    return (
        <section data-capa className="on-dark scheme-dark min-h-svh bg-leu-black text-leu-paper" aria-labelledby="titulo-conta">
            <div aria-hidden="true" className="h-(--header-h)" />
            <div className="container-site grid gap-x-14 gap-y-14 pt-6 pb-14 lado-a-lado:min-h-[calc(100svh-var(--header-h))] lado-a-lado:grid-cols-2 lado-a-lado:gap-x-10 lado-a-lado:pt-3 lado-a-lado:pb-8 leu-md:gap-x-16">
                <div className="min-w-0 self-center">
                    <h1 id="titulo-conta" className="m-0 text-[clamp(44px,5.6vw,76px)] text-balance [overflow-wrap:anywhere]">{titulo}</h1>
                    {texto && <TextoLongo className="mt-3 text-lg text-leu-gray-400">{texto}</TextoLongo>}
                    <div className="mt-6 [--recuo:12px] [@media(max-height:720px)]:[--recuo:6px]">{children}</div>
                </div>
                {lado}
            </div>
        </section>
    )
}

/** What takes the place of a form after it is sent, or when it cannot be used. The focus goes to it, because the button that had it is gone. */
export function Aviso({ titulo, texto, children }: { titulo: string; texto: string; children: ReactNode }) {
    const ref = useRef<HTMLHeadingElement>(null)
    useEffect(() => ref.current?.focus({ preventScroll: true }), [])
    return (
        <div role="status" className="flex flex-col items-start">
            <h2 ref={ref} tabIndex={-1} className="m-0 text-[32px] focus:outline-none focus-visible:shadow-none">{titulo}</h2>
            {/* Not justified: the address of the visitor is one long word, and would leave holes in the line above it. */}
            <p className="m-0 mt-3 text-lg [overflow-wrap:anywhere]">{texto}</p>
            <div className="mt-6 flex flex-wrap items-center gap-x-8 gap-y-3">{children}</div>
        </div>
    )
}
