import { useEffect, useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import CopaLiveCard from '../components/home/CopaLiveCard'
import OrganizationLogo from '../components/OrganizationLogo'
import {
    ArrowIcon, BagIcon, BracketIcon, BuildingIcon, BusIcon, CalendarIcon, CardIcon, ChartIcon, CompassIcon,
    HeartIcon, KeyIcon, ShirtIcon, StopwatchIcon, TicketIcon, TrophyIcon, UserBadgeIcon,
} from '../components/home/icons'
import { getLoggedUser } from '../services/auth'
import { getOrganizations } from '../services/competition'
import type { OrganizationHierarchy } from '../types/organizations'
import { organizationBackground } from '../utils/gradient'

type IconComponent = (props: { className?: string }) => ReactNode

interface Feature {
    icon: IconComponent
    title: string
    description: string
}

interface LiveFeature extends Feature {
    to: string
    /** Grid span on large screens, for the bento layout. */
    className?: string
}

const copaFeatures: LiveFeature[] = [
    {
        icon: CalendarIcon,
        title: 'Tabela de jogos',
        description: 'Todos os jogos da edição por dia e por quadra, com horário e local.',
        to: '/copa/tabela',
        className: 'lg:col-span-2',
    },
    {
        icon: BracketIcon,
        title: 'Chaveamentos',
        description: 'A chave de cada modalidade, do primeiro jogo à final.',
        to: '/copa/chaveamentos',
    },
    {
        icon: StopwatchIcon,
        title: 'Atletismo e Natação',
        description: 'Inscrições, provas e colocações das modalidades por tempo.',
        to: '/copa/atletismo',
    },
    {
        icon: ChartIcon,
        title: 'Máx e Mín',
        description: 'A pontuação de cada atlética em tempo real, com a faixa de pontos que ainda dá para alcançar.',
        to: '/copa/max-min',
        className: 'lg:col-span-2',
    },
    {
        icon: TrophyIcon,
        title: 'Campeões',
        description: 'O pódio de todas as edições, geral e por modalidade.',
        to: '/copa/campeoes',
        className: 'lg:col-span-2',
    },
]

const plannedFeatures: Feature[] = [
    { icon: BagIcon, title: 'Produtos', description: 'Vitrine dos kits da LEU, como os kits Inverno, Treino e Festa, e depois a compra pelo site.' },
    { icon: CardIcon, title: 'ClubLEU', description: 'Assinatura do clube com descontos em produtos e benefícios de parceiros.' },
    { icon: TicketIcon, title: 'Eventos', description: 'RoLEU, InterGestões, Melhores do Ano e FODEU, com fotos, votações e ingressos.' },
    { icon: CompassIcon, title: 'Jubileu', description: 'Programação do Jubileu e o Caça: enigmas do dia e placar das atléticas.' },
    { icon: HeartIcon, title: 'Copa Social', description: 'Doações de lacres, tampinhas e alimentos por atlética, e a parceria com a OPN.' },
    { icon: BusIcon, title: 'TUSCA', description: 'Programação e jogos dos times da LEU na TUSCA e em outros campeonatos.' },
    { icon: KeyIcon, title: 'Reservas e patrimônio', description: 'Reserva das quadras da Civil e empréstimo dos materiais da sede.' },
]

function SectionHeading({ eyebrow, title, description }: { eyebrow: string, title: string, description: string }) {
    return (
        <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.3em] text-red-400">{eyebrow}</p>
            <h2 className="mt-2 text-2xl font-semibold tracking-tight text-zinc-50 sm:text-3xl">{title}</h2>
            <p className="mt-2 text-sm text-zinc-400 sm:text-base">{description}</p>
        </div>
    )
}

function FeatureCard({ icon: Icon, title, description, to, className = '' }: LiveFeature) {
    return (
        <Link
            to={to}
            className={`group relative flex flex-col overflow-hidden rounded-3xl border border-white/10 bg-zinc-950/70 p-5 backdrop-blur transition duration-300 hover:-translate-y-0.5 hover:border-red-500/40 hover:bg-zinc-900/80 ${className}`}
        >
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-red-600/0 to-red-600/0 transition duration-300 group-hover:from-red-600/10" />
            <span className="relative inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-red-600/15 text-red-300 ring-1 ring-red-500/20">
                <Icon className="h-5 w-5" />
            </span>
            <h3 className="relative mt-4 text-base font-semibold text-zinc-50">{title}</h3>
            <p className="relative mt-1 flex-1 text-sm text-zinc-400">{description}</p>
            <span className="relative mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-red-300">
                Abrir
                <ArrowIcon className="h-4 w-4 transition group-hover:translate-x-0.5" />
            </span>
        </Link>
    )
}

function PlannedCard({ icon: Icon, title, description }: Feature) {
    return (
        <div className="flex gap-4 rounded-3xl border border-dashed border-white/10 bg-white/[0.02] p-5">
            <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-white/5 text-zinc-400 ring-1 ring-white/10">
                <Icon className="h-5 w-5" />
            </span>
            <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-base font-semibold text-zinc-200">{title}</h3>
                    <span className="rounded-full border border-amber-400/20 bg-amber-950/30 px-2 py-0.5 text-[11px] font-medium uppercase tracking-wider text-amber-300/90">Em breve</span>
                </div>
                <p className="mt-1 text-sm text-zinc-500">{description}</p>
            </div>
        </div>
    )
}

/** The AAAs of the LEU, alphabetically (the LEU itself is left out). */
function useAthletics(): OrganizationHierarchy[] | null {
    const [organizations, setOrganizations] = useState<OrganizationHierarchy[] | null>(null)
    useEffect(() => {
        let cancelled = false
        getOrganizations()
            .then((all) => !cancelled && setOrganizations(all.filter((org) => org.name !== 'LEU').sort((a, b) => a.name.localeCompare(b.name, 'pt-BR'))))
            .catch(() => !cancelled && setOrganizations([]))
        return () => {
            cancelled = true
        }
    }, [])
    return organizations
}

export default function HomePage() {
    const athletics = useAthletics()
    const user = getLoggedUser()

    const communityFeatures: LiveFeature[] = [
        {
            icon: BuildingIcon,
            title: 'Entidades',
            description: 'A LEU e as atléticas: presidência, diretorias, membros e identidade visual.',
            to: '/entidades',
        },
        {
            icon: ShirtIcon,
            title: 'Times e DMs',
            description: 'Os times de cada modalidade, com elenco, diretores de modalidade e participações em campeonatos.',
            to: '/entidades',
        },
        {
            icon: UserBadgeIcon,
            title: 'Perfil de atleta',
            description: 'Seus times, cargos, participações nas copas e premiações, como medalhas e Atleta Destaque.',
            to: user ? `/pessoas/${encodeURIComponent(user.email)}` : '/login?redirect=%2Fperfil',
        },
    ]

    return (
        <main className="flex-1">
            {/* Hero */}
            <section className="relative overflow-hidden">
                <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_left,rgb(220_38_38/0.22),transparent_55%)]" />
                <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(rgb(255_255_255/0.03)_1px,transparent_1px),linear-gradient(90deg,rgb(255_255_255/0.03)_1px,transparent_1px)] bg-[size:48px_48px] [mask-image:radial-gradient(ellipse_at_center,black,transparent_75%)]" />

                <div className="relative mx-auto grid max-w-6xl gap-10 px-4 py-14 md:px-8 md:py-20 lg:grid-cols-[1.15fr_1fr] lg:items-center">
                    <div>
                        <span className="inline-flex items-center gap-2 rounded-full border border-red-500/25 bg-red-950/40 px-3 py-1 text-xs font-medium text-red-200">
                            Liga das Engenharias da UNICAMP
                        </span>
                        <h1 className="mt-5 text-4xl font-semibold leading-[1.05] tracking-tight text-zinc-50 sm:text-5xl lg:text-6xl">
                            As atléticas das engenharias,{' '}
                            <span className="bg-gradient-to-r from-red-400 via-red-500 to-orange-400 bg-clip-text text-transparent">em um só lugar.</span>
                        </h1>
                        <p className="mt-5 max-w-xl text-base text-zinc-400 sm:text-lg">
                            Acompanhe a Copa Bixo e a Copa Eng em tempo real, conheça as atléticas e os times e guarde no seu perfil tudo o que você conquistou.
                        </p>
                        <div className="mt-8 flex flex-wrap gap-3">
                            <Link to="/copa" className="group inline-flex items-center gap-2 rounded-2xl bg-red-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-red-900/40 transition hover:bg-red-500">
                                Acompanhar a Copa
                                <ArrowIcon className="h-4 w-4 transition group-hover:translate-x-0.5" />
                            </Link>
                            <Link to="/entidades" className="inline-flex items-center gap-2 rounded-2xl border border-white/15 bg-white/5 px-5 py-3 text-sm font-semibold text-zinc-100 transition hover:bg-white/10">
                                Conhecer as atléticas
                            </Link>
                        </div>

                        <dl className="mt-10 grid max-w-md grid-cols-3 gap-4 border-t border-white/10 pt-6">
                            <div>
                                <dt className="text-xs text-zinc-500">Atléticas</dt>
                                <dd className="mt-1 text-2xl font-semibold tabular-nums text-zinc-50">{athletics?.length || 9}</dd>
                            </div>
                            <div>
                                <dt className="text-xs text-zinc-500">Copas por ano</dt>
                                <dd className="mt-1 text-2xl font-semibold tabular-nums text-zinc-50">2</dd>
                            </div>
                            <div>
                                <dt className="text-xs text-zinc-500">Diretorias</dt>
                                <dd className="mt-1 text-2xl font-semibold tabular-nums text-zinc-50">9</dd>
                            </div>
                        </dl>
                    </div>

                    <CopaLiveCard />
                </div>
            </section>

            {/* Athletics strip */}
            <section className="border-y border-white/10 bg-black/40 backdrop-blur">
                <div className="mx-auto max-w-6xl px-4 py-6 md:px-8">
                    <p className="text-center text-xs font-medium uppercase tracking-[0.25em] text-zinc-500">As atléticas da LEU</p>
                    <div className="mt-4 flex flex-wrap justify-center gap-3">
                        {(athletics ?? []).map((org) => (
                            <Link
                                key={org.id}
                                to={`/entidades/${org.id}`}
                                title={org.name}
                                className="group flex w-24 flex-col items-center gap-2 rounded-2xl p-2 transition hover:bg-white/5"
                            >
                                <span className="rounded-2xl p-[2px] transition group-hover:scale-105" style={{ background: organizationBackground(org.gradient) }}>
                                    <OrganizationLogo organization={org} className="h-14 w-14 bg-black/60" />
                                </span>
                                <span className="max-w-full truncate text-xs text-zinc-400 group-hover:text-zinc-200">{org.short_name ?? org.name}</span>
                            </Link>
                        ))}
                        {athletics === null ? Array.from({ length: 9 }, (_, index) => (
                            <span key={index} className="flex w-24 flex-col items-center gap-2 p-2">
                                <span className="h-[60px] w-[60px] rounded-2xl bg-white/5 motion-safe:animate-pulse" />
                                <span className="h-3 w-12 rounded bg-white/5" />
                            </span>
                        )) : null}
                    </div>
                </div>
            </section>

            <div className="mx-auto max-w-6xl space-y-20 px-4 py-16 md:px-8 md:py-20">
                {/* Copa */}
                <section className="space-y-8">
                    <SectionHeading
                        eyebrow="Copa"
                        title="Tudo da Copa, ao vivo"
                        description="A Copa Bixo e a Copa Eng reúnem as atléticas em dezenas de modalidades. Acompanhe jogos, chaves e a pontuação de cada edição."
                    />
                    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                        {copaFeatures.map((feature) => <FeatureCard key={feature.title} {...feature} />)}
                    </div>
                </section>

                {/* Community */}
                <section className="space-y-8">
                    <SectionHeading
                        eyebrow="Comunidade"
                        title="Gente, times e atléticas"
                        description="Cada atlética, cada time e cada aluno tem a sua página, mantida pela própria gestão."
                    />
                    <div className="grid gap-4 md:grid-cols-3">
                        {communityFeatures.map((feature) => <FeatureCard key={feature.title} {...feature} />)}
                    </div>
                </section>

                {/* Roadmap */}
                <section className="space-y-8">
                    <SectionHeading
                        eyebrow="Em breve"
                        title="O que vem por aí"
                        description="O site vai reunir todas as frentes da LEU, do esporte aos eventos e produtos."
                    />
                    <div className="grid gap-4 md:grid-cols-2">
                        {plannedFeatures.map((feature) => <PlannedCard key={feature.title} {...feature} />)}
                    </div>
                </section>
            </div>

            <footer className="border-t border-white/10 bg-black/50">
                <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 px-4 py-6 text-xs text-zinc-500 sm:flex-row md:px-8">
                    <p><span className="font-semibold uppercase tracking-[0.3em] text-red-400">Leu</span> · Liga das Engenharias da UNICAMP</p>
                    <nav className="flex gap-4">
                        <Link to="/copa" className="hover:text-zinc-300">Copa</Link>
                        <Link to="/entidades" className="hover:text-zinc-300">Entidades</Link>
                        <Link to="/copa/campeoes" className="hover:text-zinc-300">Campeões</Link>
                    </nav>
                </div>
            </footer>
        </main>
    )
}
