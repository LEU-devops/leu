interface Props { size?: number | string; stroke?: number; className?: string; 'aria-hidden'?: boolean | 'true' }

/** Plastic bottle cap with its safety ring, drawn on the same 24px grid and with the same line as the Tabler icons, which do not have one. */
export default function IconeTampinha({ size = 24, stroke = 2, ...props }: Props) {
    return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round" {...props}>
            <path d="M4.2 7.2a7.8 2.7 0 1 0 15.6 0a7.8 2.7 0 1 0 -15.6 0" />
            <path d="M4.2 7.2l-1.2 7.8c0 1.767 4.03 3.2 9 3.2s9 -1.433 9 -3.2l-1.2 -7.8" />
            <path d="M3 15v2.6c0 1.767 4.03 3.2 9 3.2s9 -1.433 9 -3.2v-2.6" />
            <path d="M7.6 12.4l-.3 2.6M12 13v2.6M16.4 12.4l.3 2.6" />
        </svg>
    )
}
