import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { getDisplayName, getLoggedUser } from '../services/auth'
import { getOrganizations } from '../services/competition'
import type { OrganizationHierarchy, OrganizationMember } from '../types/organizations'
import type { SportsTeam } from '../types/sports'
import { getSportsTeams } from '../services/sports'
import { getProductOwners } from '../services/products'
import EditionProvider from '../components/EditionProvider'
import { isPresidency } from '../utils/roles'

/** Top-level areas; each area groups its own pages behind sub-tabs (see CopaLayout). */
const links = [
    { to: '/home', label: 'Home' },
    { to: '/calendario', label: 'Calendário' },
    { to: '/produtos', label: 'Produtos' },
    { to: '/copa', label: 'Copa' },
    { to: '/entidades', label: 'Entidades' },
]

interface ManageOrganizationItem {
    id: number
    name: string
    members: boolean
    identity: boolean
    sports: boolean
}

function profileInitials(name: string): string {
    const parts = name.trim().split(/\s+/).filter(Boolean)
    if (parts.length === 0)
        return 'U'
    if (parts.length === 1)
        return parts[0].slice(0, 2).toUpperCase()
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase()
}

function isDirectorOf(member: OrganizationMember, area: string): boolean {
    return member.role === 'diretor' && (member.director_area ?? '').trim().toLowerCase() === area
}

/** Mirrors the backend rules: the presidency (presidente, vice) and secretaries manage members; the presidency and marketing manage the identity. */
function canManageMembers(member: OrganizationMember): boolean {
    return isPresidency(member.role) || isDirectorOf(member, 'secretaria')
}

function canManageIdentity(member: OrganizationMember): boolean {
    return isPresidency(member.role) || isDirectorOf(member, 'marketing')
}

/** The presidency and sports directors manage teams, DMs and awards. */
function canManageSports(member: OrganizationMember): boolean {
    return isPresidency(member.role) || isDirectorOf(member, 'esportes')
}

function organizationsToManage(organizations: OrganizationHierarchy[], userEmail: string): ManageOrganizationItem[] {
    return organizations
        .map((organization) => {
            const positions = organization.members.filter((member) => member.email === userEmail)
            return {
                id: organization.id,
                name: organization.name,
                members: positions.some(canManageMembers),
                identity: positions.some(canManageIdentity),
                sports: positions.some(canManageSports),
            }
        })
        .filter((item) => item.members || item.identity || item.sports)
}

export default function AppLayout() {
    const navigate = useNavigate()
    const location = useLocation()

    const user = getLoggedUser()
    const displayName = user ? getDisplayName(user) : null
    const profileButtonName = user?.nickname ?? null

    const [menuOpen, setMenuOpen] = useState(false)
    const [manageOrgs, setManageOrgs] = useState<ManageOrganizationItem[]>([])
    /** Teams the user is a DM of, to edit their rosters. */
    const [dmTeams, setDmTeams] = useState<SportsTeam[]>([])
    /** Whether the user manages any products (presidency or Produtos of an entity, DM of a team). */
    const [managesProducts, setManagesProducts] = useState(false)
    const menuRef = useRef<HTMLDivElement | null>(null)

    useEffect(() => {
        if (!user) {
            setManageOrgs([])
            setDmTeams([])
            return
        }

        let cancelled = false
        getOrganizations()
            .then((organizations) => {
                if (cancelled)
                    return
                setManageOrgs(organizationsToManage(organizations, user.email))
            })
            .catch(() => {
                if (!cancelled)
                    setManageOrgs([])
            })
        getProductOwners()
            .then((owners) => {
                if (!cancelled)
                    setManagesProducts(owners.length > 0)
            })
            .catch(() => {
                if (!cancelled)
                    setManagesProducts(false)
            })
        getSportsTeams()
            .then((teams) => {
                if (!cancelled)
                    setDmTeams(teams.filter((team) => team.members.some((member) => member.email === user.email && member.is_dm)))
            })
            .catch(() => {
                if (!cancelled)
                    setDmTeams([])
            })

        return () => {
            cancelled = true
        }
    }, [user?.email])

    useEffect(() => {
        setMenuOpen(false)
    }, [location.pathname, location.search])

    useEffect(() => {
        if (!menuOpen)
            return

        function handleClickOutside(event: MouseEvent) {
            if (!menuRef.current)
                return
            if (event.target instanceof Node && !menuRef.current.contains(event.target))
                setMenuOpen(false)
        }

        function handleEscape(event: KeyboardEvent) {
            if (event.key === 'Escape')
                setMenuOpen(false)
        }

        document.addEventListener('mousedown', handleClickOutside)
        document.addEventListener('keydown', handleEscape)
        return () => {
            document.removeEventListener('mousedown', handleClickOutside)
            document.removeEventListener('keydown', handleEscape)
        }
    }, [menuOpen])

    const redirectTarget = useMemo(() => {
        const current = `${location.pathname}${location.search}${location.hash}`
        return `/login?redirect=${encodeURIComponent(current)}`
    }, [location.pathname, location.search, location.hash])

    function onProfileClick() {
        if (!user) {
            navigate(redirectTarget)
            return
        }
        setMenuOpen((open) => !open)
    }
    console.log(user)
    return (
        <div className="relative z-10 flex min-h-screen flex-col">
            <header className="sticky top-0 z-20 border-b border-white/10 bg-black/65 backdrop-blur">
                <div className="flex h-14 items-center gap-6 px-4 md:px-8">
                    <NavLink to="/home" className="text-xs font-semibold uppercase tracking-[0.35em] text-red-400">
                        Leu
                    </NavLink>

                    <nav className="flex min-w-0 flex-1 items-center gap-1 overflow-x-auto [scrollbar-width:none]">
                        {links.map((link) => (
                            <NavLink
                                key={link.to}
                                to={link.to}
                                className={({ isActive }) =>
                                    `shrink-0 whitespace-nowrap rounded-xl px-3 py-1.5 text-sm transition ${
                                        isActive ? 'bg-red-950/50 text-zinc-50' : 'text-zinc-300 hover:bg-white/5'
                                    }`
                                }
                            >
                                {link.label}
                            </NavLink>
                        ))}
                    </nav>

                    <div ref={menuRef} className="relative">
                        <button
                            type="button"
                            onClick={onProfileClick}
                            className="flex items-center gap-2 rounded-2xl border border-white/10 bg-white/5 px-2.5 py-1.5 text-left transition hover:bg-white/10"
                        >
                            {user?.profile_photo_url ? (
                                <img
                                    src={`${import.meta.env.VITE_API_URL}${user.profile_photo_url}`}
                                    alt="Foto de perfil"
                                    className="h-8 w-8 rounded-full object-cover"
                                />
                            ) : (
                                <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-red-700/80 text-xs font-semibold text-white">
                                    {user && profileButtonName ? profileInitials(profileButtonName) : '→'}
                                </span>
                            )}
                            <span className="hidden max-w-[10rem] truncate text-sm text-zinc-200 sm:block">
                                {user && profileButtonName ? profileButtonName : 'Fazer Login'}
                            </span>
                        </button>

                        {user && menuOpen ? (
                            <div className="absolute right-0 top-12 w-64 rounded-2xl border border-white/10 bg-zinc-950/95 p-2 shadow-2xl shadow-black/50">
                                <div className="px-2 py-1.5">
                                    <p className="truncate text-sm font-semibold text-zinc-100">{displayName}</p>
                                    <p className="truncate text-xs text-zinc-500">{user.email}</p>
                                </div>

                                <div className="my-1 h-px bg-white/10" />

                                <Link
                                    to="/perfil"
                                    className="block rounded-xl px-3 py-2 text-sm text-zinc-200 transition hover:bg-white/10"
                                >
                                    Gerenciar Perfil
                                </Link>
                                <Link
                                    to={`/pessoas/${encodeURIComponent(user.email)}`}
                                    className="block rounded-xl px-3 py-2 text-sm text-zinc-200 transition hover:bg-white/10"
                                >
                                    Ver Perfil Público
                                </Link>

                                {managesProducts ? (
                                    <Link
                                        to="/produtos/gerenciar"
                                        className="block rounded-xl px-3 py-2 text-sm text-zinc-200 transition hover:bg-white/10"
                                    >
                                        Gerenciar Produtos
                                    </Link>
                                ) : null}

                                {manageOrgs.flatMap((organization) => [
                                    organization.members ? (
                                        <Link
                                            key={`${organization.id}-members`}
                                            to={`/entidades/${organization.id}/membros`}
                                            className="block rounded-xl px-3 py-2 text-sm text-zinc-200 transition hover:bg-white/10"
                                        >
                                            {organization.name}: Gerenciar Membros
                                        </Link>
                                    ) : null,
                                    organization.identity ? (
                                        <Link
                                            key={`${organization.id}-identity`}
                                            to={`/entidades/${organization.id}/identidade`}
                                            className="block rounded-xl px-3 py-2 text-sm text-zinc-200 transition hover:bg-white/10"
                                        >
                                            {organization.name}: Gerenciar IV
                                        </Link>
                                    ) : null,
                                    organization.sports ? (
                                        <Link
                                            key={`${organization.id}-sports`}
                                            to={`/entidades/${organization.id}/esportes`}
                                            className="block rounded-xl px-3 py-2 text-sm text-zinc-200 transition hover:bg-white/10"
                                        >
                                            {organization.name}: Gerenciar Esportes
                                        </Link>
                                    ) : null,
                                ])}

                                {dmTeams.map((team) => (
                                    <Link
                                        key={`dm-${team.id}`}
                                        to={`/times/${team.id}`}
                                        className="block rounded-xl px-3 py-2 text-sm text-zinc-200 transition hover:bg-white/10"
                                    >
                                        DM: {team.name} ({team.organization.name})
                                    </Link>
                                ))}
                            </div>
                        ) : null}
                    </div>
                </div>
            </header>

            <div className="flex min-h-0 flex-1 flex-col">
                <EditionProvider>
                    <Outlet />
                </EditionProvider>
            </div>
        </div>
    )
}
