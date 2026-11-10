/** Line icons of the home page (24×24, stroke = currentColor). */
import type { ReactNode } from 'react'

interface Props {
    className?: string
}

function Icon({ className = 'h-5 w-5', children }: Props & { children: ReactNode }) {
    return (
        <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            {children}
        </svg>
    )
}

export const CalendarIcon = (p: Props) => (
    <Icon {...p}><rect x="3.5" y="5" width="17" height="15" rx="2.5" /><path d="M3.5 10h17M8 3v4M16 3v4M8 14h2M14 14h2M8 17h2" /></Icon>
)
export const BracketIcon = (p: Props) => (
    <Icon {...p}><path d="M3 5h5v5H3M3 14h5v5H3M8 7.5h3v9H8M11 12h4M15 9.5h6v5h-6z" /></Icon>
)
export const StopwatchIcon = (p: Props) => (
    <Icon {...p}><circle cx="12" cy="13.5" r="7" /><path d="M12 13.5V10M10 3h4M12 3v3.5M18.5 6.5l1.2-1.2" /></Icon>
)
export const ChartIcon = (p: Props) => (
    <Icon {...p}><path d="M4 20V4M4 20h16" /><path d="M8 16v-4M12 16V8M16 16v-6" /></Icon>
)
export const TrophyIcon = (p: Props) => (
    <Icon {...p}><path d="M8 4h8v5a4 4 0 0 1-8 0V4zM8 6H5v1.5A3 3 0 0 0 8 10.5M16 6h3v1.5a3 3 0 0 1-3 3M12 13v3M8.5 20h7l-.8-4H9.3z" /></Icon>
)
export const BuildingIcon = (p: Props) => (
    <Icon {...p}><path d="M3 20h18M5 20V9l7-5 7 5v11M9 20v-5h6v5M9 11h.01M15 11h.01" /></Icon>
)
export const ShirtIcon = (p: Props) => (
    <Icon {...p}><path d="M9 3.5 4 6l1.5 4.5L7 10v10h10V10l1.5.5L20 6l-5-2.5a3 3 0 0 1-6 0z" /></Icon>
)
export const UserBadgeIcon = (p: Props) => (
    <Icon {...p}><circle cx="12" cy="8" r="3.5" /><path d="M5 20a7 7 0 0 1 14 0" /><path d="m17.5 3.5.6 1.2 1.3.2-1 .9.3 1.3-1.2-.6-1.2.6.3-1.3-1-.9 1.3-.2z" /></Icon>
)
export const BagIcon = (p: Props) => (
    <Icon {...p}><path d="M5 8h14l-1 12H6L5 8z" /><path d="M9 10V6.5a3 3 0 0 1 6 0V10" /></Icon>
)
export const CardIcon = (p: Props) => (
    <Icon {...p}><rect x="3" y="5.5" width="18" height="13" rx="2.5" /><path d="M3 10h18M7 15h3" /></Icon>
)
export const TicketIcon = (p: Props) => (
    <Icon {...p}><path d="M4 7.5A1.5 1.5 0 0 1 5.5 6h13A1.5 1.5 0 0 1 20 7.5V10a2 2 0 0 0 0 4v2.5a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 16.5V14a2 2 0 0 0 0-4z" /><path d="M14 6v12" strokeDasharray="2 2" /></Icon>
)
export const CompassIcon = (p: Props) => (
    <Icon {...p}><circle cx="12" cy="12" r="8.5" /><path d="m15.5 8.5-2 5-5 2 2-5z" /></Icon>
)
export const HeartIcon = (p: Props) => (
    <Icon {...p}><path d="M12 19.5s-7.5-4.4-7.5-10A4.2 4.2 0 0 1 12 7a4.2 4.2 0 0 1 7.5 2.5c0 5.6-7.5 10-7.5 10z" /></Icon>
)
export const BusIcon = (p: Props) => (
    <Icon {...p}><rect x="4.5" y="3.5" width="15" height="14" rx="2.5" /><path d="M4.5 11h15M8 17.5V20M16 17.5V20M8 14.5h.01M16 14.5h.01" /></Icon>
)
export const KeyIcon = (p: Props) => (
    <Icon {...p}><circle cx="8" cy="15" r="4" /><path d="m11 12 8.5-8.5M16 7l2 2M18.5 4.5l1.5 1.5" /></Icon>
)
export const ArrowIcon = (p: Props) => (
    <Icon {...p}><path d="M5 12h14M13 6l6 6-6 6" /></Icon>
)
