import { IconArrowLeft } from '@tabler/icons-react'
import { useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import EscudoAtletica from '../../../components/site/EscudoAtletica'
import { useAsync } from '../../../hooks/useAsync'
import { cx } from '../../../lib/cx'
import { ehTitulo } from '../../../lib/conquistas'
import { listarAtleticas } from '../../../services/leu'
import { campeaAtualDe, escudoDe, FONTE_PAGINA, nomeDaAtletica, type EventoComCampea } from './dados'

/** Logo of an event (public/eventos/<slug>.webp), square corners, sized by className; renders nothing when the file is missing. */
export function LogoEvento({ src, className }: { src?: string; className?: string }) {
    const [falhou, setFalhou] = useState(false)
    if (!src || falhou) return null
    return <img src={src} alt="" width={160} height={160} decoding="async" className={cx('block shrink-0 object-contain', className)} onError={() => setFalhou(true)} />
}

/** Current champion of an event, on the black top: shield on a white square (dark shields vanish on black), sigla and year. Links to the atlética. */
function CampeaAtual({ evento }: { evento: EventoComCampea }) {
    const atleticas = useAsync(listarAtleticas, [])
    const campea = campeaAtualDe(evento)
    if (!campea) return null
    return (
        <Link to={`/atleticas/${campea.id}`} className="group flex items-center gap-5 text-leu-paper">
            <span className="inline-flex shrink-0 bg-leu-paper p-2">
                <EscudoAtletica atletica={escudoDe(campea.id, atleticas.dados)} semMoldura decorativo className="[--tamanho:64px] leu-md:[--tamanho:88px]" />
            </span>
            <span className="min-w-0">
                <span className="block text-base text-leu-gray-400">Atual campeã</span>
                <span className="num mt-1 block text-[36px] leading-none font-extrabold group-hover:underline group-hover:underline-offset-4 leu-md:text-[44px]">{campea.id}</span>
                <span className="mt-1 block text-sm text-leu-gray-400">Edição <span className="num">{campea.ano}</span></span>
            </span>
        </Link>
    )
}

/**
 * Black top of an event page: back link (same icon as the team and atlética pages), logo, the name in the
 * h1 size and optional organiser; Copa Eng, Copa Bixe and JubiLEU also show the current champion.
 */
export function CabecalhoEvento({ nome, logo, organizacao, campea }: { nome: string; logo?: string; organizacao?: string; campea?: EventoComCampea }) {
    return (
        <header className="on-dark bg-leu-black text-leu-paper">
            <div className="container-site pt-6">
                <Link to="/eventos" className="inline-flex min-h-(--tap-min) items-center gap-2 font-semibold text-leu-paper hover:underline hover:underline-offset-4">
                    <IconArrowLeft size={20} stroke={1.5} aria-hidden="true" /> Voltar para os eventos
                </Link>
            </div>
            <div className="container-site grid gap-10 pt-6 pb-12 leu-md:grid-cols-[minmax(0,1fr)_auto] leu-md:items-end leu-md:gap-14 leu-md:pt-10 leu-md:pb-16">
                <div className="flex min-w-0 flex-col items-start gap-6 sm:flex-row sm:items-center sm:gap-8">
                    <LogoEvento src={logo} className="size-24 leu-md:size-[140px]" />
                    <div className="min-w-0">
                        <h1 className="m-0">{nome}</h1>
                        {organizacao && <p className="m-0 mt-4 text-lg text-leu-gray-400">{organizacao}</p>}
                    </div>
                </div>
                {campea && <CampeaAtual evento={campea} />}
            </div>
        </header>
    )
}

/** Body of an event page under the black top: one readable column, sections split by thin lines. */
export function CorpoEvento({ children }: { children: ReactNode }) {
    return (
        <div className="container-site pb-(--section-y)">
            <div className="max-w-[900px]">{children}</div>
        </div>
    )
}

/** "Como funciona": the text of the event (comoFunciona in eventos.json), at a readable line length. */
export function ComoFunciona({ texto, children }: { texto: string; children?: ReactNode }) {
    return (
        <Secao titulo="Como funciona" id="como-funciona">
            <p className="m-0 max-w-[65ch] text-lg leading-[1.7]">{texto}</p>
            {children}
        </Secao>
    )
}

export function Secao({ titulo, id, children }: { titulo: string; id: string; children: ReactNode }) {
    return (
        <section className="border-t border-leu-gray-200 py-10 first:border-t-0" aria-labelledby={id}>
            <h2 id={id} className="m-0 mb-5 text-(length:--text-h3)">{titulo}</h2>
            {children}
        </section>
    )
}

/** Podium of one edition: three columns, so each atlética is an easy tap and the list stays short on phones. */
export function Podio({ codigos }: { codigos: string[] }) {
    return (
        <ol className="m-0 grid max-w-[480px] list-none grid-cols-3 gap-x-2 p-0">
            {codigos.map((codigo, i) => (
                <li key={codigo}>
                    <Link to={`/atleticas/${nomeDaAtletica(codigo)}`} className="flex min-h-(--tap-min) flex-col justify-center leading-tight hover:text-[#C10000]">
                        <span className="num text-sm text-[#4D483F]">{i + 1}º</span>
                        <span className="font-semibold">{nomeDaAtletica(codigo)}</span>
                    </Link>
                </li>
            ))}
        </ol>
    )
}

export function RodapeFonte() {
    return <p className="m-0 max-w-none border-t border-leu-gray-200 pt-6 text-sm text-[#4D483F]">{FONTE_PAGINA}</p>
}

/** Placing text: red for titles, neutral for the rest. */
export function Colocacao({ texto }: { texto: string }) {
    return <span className={ehTitulo(texto) ? 'font-bold text-[#C10000]' : 'text-[#4D483F]'}>{texto}</span>
}

export function Ano({ ano }: { ano: number | null }) {
    return ano === null ? <span className="text-[#4D483F]">Ano não informado</span> : <span className="num">{ano}</span>
}
