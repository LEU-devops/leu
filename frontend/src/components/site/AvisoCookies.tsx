import { IconCookie } from '@tabler/icons-react'
import { Link } from 'react-router-dom'
import { textos } from '../../content/textos'
import { useEscolhaCookies } from '../../hooks/useEscolhaCookies'
import { escolherCookies, type EscolhaCookies } from '../../lib/escolhaCookies'
import { Button } from '../ui'
import TextoLongo from './TextoLongo'

const t = textos.cookies

/**
 * Cookies notice, until the visitor answers. "Rejeitar" (white outline, see-through) and "Aceitar" (red) are side by side, in the same size, one tap each.
 * It sticks to the bottom of the screen but has its own place after the footer, so at the end of the page it covers nothing.
 */
export default function AvisoCookies() {
    const escolha = useEscolhaCookies()
    if (escolha) return null

    const responder = (nova: EscolhaCookies) => {
        escolherCookies(nova)
        // The button that had the focus is gone: go on from the page.
        document.getElementById('conteudo')?.focus({ preventScroll: true })
    }

    return (
        <div className="site sticky bottom-0 z-40" data-aviso-cookies>
            <section aria-labelledby="aviso-cookies" className="on-dark border-t border-white/15 bg-leu-black text-leu-paper">
                <div className="container-site flex flex-col gap-4 pt-4 pb-[max(1rem,env(safe-area-inset-bottom))] leu-md:flex-row leu-md:items-center leu-md:justify-between leu-md:gap-10">
                    <div className="flex items-start gap-4 leu-md:items-center">
                        <IconCookie size={36} stroke={1.75} aria-hidden="true" className="shrink-0" />
                        <div className="min-w-0 flex-1">
                            <p id="aviso-cookies" className="m-0 text-lg leading-snug font-bold">{t.titulo}</p>
                            <TextoLongo className="mt-1 text-base leading-normal text-leu-gray-200 leu-md:max-w-none">
                                {t.aviso}{' '}
                                <Link to="/cookies" className="font-semibold text-leu-paper underline underline-offset-4 hover:decoration-2">{t.politica}</Link>.
                            </TextoLongo>
                        </div>
                    </div>
                    <div className="grid shrink-0 grid-cols-2 gap-3 sm:w-80">
                        <Button variante="contornoClaro" className="px-4" onClick={() => responder('rejeitados')}>{t.rejeitar}</Button>
                        <Button className="px-4" onClick={() => responder('aceitos')}>{t.aceitar}</Button>
                    </div>
                </div>
            </section>
        </div>
    )
}
