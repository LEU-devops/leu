interface Props { size?: number | string; stroke?: number; className?: string; 'aria-hidden'?: boolean | 'true' }

/** Pull tab of a drink can, drawn on the same 24px grid and with the same line as the Tabler icons, which do not have one. */
export default function IconeLacre({ size = 24, stroke = 2, ...props }: Props) {
    return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round" {...props}>
            <path d="M12 2.5c-3.3 0 -5 2.2 -5 4.8c0 1.5 .4 2.5 .4 4c0 1.5 -.9 2.7 -.9 5a5.5 5.2 0 0 0 11 0c0 -2.3 -.9 -3.5 -.9 -5c0 -1.5 .4 -2.5 .4 -4c0 -2.6 -1.7 -4.8 -5 -4.8" />
            <path d="M9.3 16.2a2.7 2.5 0 1 0 5.4 0a2.7 2.5 0 1 0 -5.4 0" />
            <path d="M10.5 7.3a1.5 1.5 0 1 0 3 0a1.5 1.5 0 1 0 -3 0" />
        </svg>
    )
}
