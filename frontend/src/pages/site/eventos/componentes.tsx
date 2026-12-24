import { IconArrowLeft } from '@tabler/icons-react'
import { useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import EscudoAtletica from '../../../components/site/EscudoAtletica'
import Secao from '../../../components/site/Secao'
import { corpoPagina } from '../../../components/site/estilosPagina'
import { escudosMonocromaticos } from '../../../data/atleticas'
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

/** Current champion of an event, on the black top: shield (a one-colour one is drawn in white, which reads on black), sigla and year. Links to the atlética. */
function CampeaAtual({ evento }: { evento: EventoComCampea }) {
    const atleticas = useAsync(listarAtleticas, [])
    const campea = campeaAtualDe(evento)
    if (!campea) return null
    return (
        <Link to={`/atleticas/${campea.id}`} className="group flex items-center gap-5 text-leu-paper">
            <EscudoAtletica atletica={escudoDe(campea.id, atleticas.dados)} semMoldura decorativo className={cx('[--tamanho:72px] leu-md:[--tamanho:104px]', escudosMonocromaticos.has(campea.id) && 'brightness-0 invert')} />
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
        <header data-capa className="on-dark bg-leu-black text-leu-paper">
            <div className="container-site pt-[calc(var(--header-h)+24px)]">
                <Link to="/eventos" className="inline-flex min-h-(--tap-min) items-center gap-2 font-semibold text-leu-paper hover:underline hover:underline-offset-4">
                    <IconArrowLeft size={20} stroke={1.5} aria-hidden="true" /> Voltar para os eventos
                </Link>
            </div>
            <div className="container-site grid gap-10 pt-6 pb-12 leu-md:grid-cols-[minmax(0,1fr)_auto] leu-md:items-end leu-md:gap-14 leu-md:pt-10 leu-md:pb-16">
                <div className="flex min-w-0 flex-col items-start gap-6 sm:flex-row sm:items-center sm:gap-8">
                    {/* The files with their own background (JubiLEU on black, NDU on white) blend into the black top. */}
                    <LogoEvento src={logo} className={cx('size-24 leu-md:size-[140px]', logo?.includes('jubileu') && 'mix-blend-lighten', logo?.includes('ndu') && 'brightness-200 grayscale invert mix-blend-lighten')} />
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

/** Body of an event page under the black top: full-width sections split by thin lines, like the team pages. */
export function CorpoEvento({ children }: { children: ReactNode }) {
    return <div className={corpoPagina}>{children}</div>
}

/** "Como funciona": the text of the event (comoFunciona in eventos.json). */
export function ComoFunciona({ texto, children }: { texto: string; children?: ReactNode }) {
    return (
        <Secao titulo="Como funciona" id="como-funciona">
            <p className="m-0 max-w-[72ch] text-lg leading-[1.6] text-pretty">{texto}</p>
            {children}
        </Secao>
    )
}

/** Podium of one edition: three columns, so each atlética is an easy tap and the list stays short on phones. */
export function Podio({ codigos }: { codigos: string[] }) {
    return (
        <ol className="m-0 grid max-w-[640px] list-none grid-cols-3 gap-x-2 p-0">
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
    return <p className="m-0 max-w-none py-6! text-sm text-[#4D483F]">{FONTE_PAGINA}</p>
}

/** Placing text: red for titles, neutral for the rest. */
export function Colocacao({ texto }: { texto: string }) {
    return <span className={ehTitulo(texto) ? 'font-bold text-[#C10000]' : 'text-[#4D483F]'}>{texto}</span>
}

export function Ano({ ano }: { ano: number | null }) {
    return ano === null ? <span className="text-[#4D483F]">Ano não informado</span> : <span className="num">{ano}</span>
}
