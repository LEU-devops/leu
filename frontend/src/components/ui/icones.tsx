/** Inline SVG icons (stroke = currentColor). Decorative: the parent gives the accessible name. */
const base = { width: 20, height: 20, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true, focusable: false } as const

export function IconeUsuario() {
    return <svg {...base}><circle cx="12" cy="8" r="4" /><path d="M4 21c0-4 3.6-7 8-7s8 3 8 7" /></svg>
}
export function IconeMenu() {
    return <svg {...base}><path d="M4 7h16M4 12h16M4 17h16" /></svg>
}
export function IconeFechar() {
    return <svg {...base}><path d="M6 6l12 12M18 6L6 18" /></svg>
}
export function IconeSeta() {
    return <svg {...base} width={16} height={16}><path d="M6 9l6 6 6-6" /></svg>
}
export function IconeInstagram({ tamanho = 18 }: { tamanho?: number }) {
    return <svg {...base} width={tamanho} height={tamanho}><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.5" cy="6.5" r="0.6" fill="currentColor" /></svg>
}
export function IconeLinkedin({ tamanho = 18 }: { tamanho?: number }) {
    return <svg {...base} width={tamanho} height={tamanho}><rect x="3" y="3" width="18" height="18" rx="3" /><path d="M8 11v5M8 8v.01M12 16v-5M12 13c0-1.7 1-2 2-2s2 .6 2 2v3" /></svg>
}
/** Official Cheers symbol (public/redes/cheers.png) used as a mask, so it follows the text colour like the line icons. */
export function IconeCheers({ tamanho = 18 }: { tamanho?: number }) {
    return (
        <span
            aria-hidden="true"
            className="inline-block bg-current"
            style={{ width: tamanho, height: tamanho, maskImage: 'url(/redes/cheers.png)', WebkitMaskImage: 'url(/redes/cheers.png)', maskSize: 'contain', WebkitMaskSize: 'contain', maskRepeat: 'no-repeat', WebkitMaskRepeat: 'no-repeat', maskPosition: 'center', WebkitMaskPosition: 'center' }}
        />
    )
}
export function IconeMapa() {
    return <svg {...base} width={18} height={18}><path d="M12 21s-7-5.6-7-11a7 7 0 0 1 14 0c0 5.4-7 11-7 11z" /><circle cx="12" cy="10" r="2.5" /></svg>
}
export function IconeMais() {
    return <svg {...base}><path d="M12 5v14M5 12h14" /></svg>
}
export function IconeMenos() {
    return <svg {...base}><path d="M5 12h14" /></svg>
}
export function IconeSetaDireita() {
    return <svg {...base} width={16} height={16}><path d="M5 12h14M13 6l6 6-6 6" /></svg>
}
export function IconeSetaDiagonal() {
    return <svg {...base} width={16} height={16}><path d="M7 17L17 7M9 7h8v8" /></svg>
}
export function IconeEmail() {
    return <svg {...base} width={18} height={18}><rect x="3" y="5" width="18" height="14" rx="2" /><path d="M3 7l9 6 9-6" /></svg>
}
export function IconeAlimento() {
    return <svg {...base}><path d="M4 10h16l-1.5 9a2 2 0 0 1-2 1.7h-9a2 2 0 0 1-2-1.7z" /><path d="M8 10V7a4 4 0 0 1 8 0v3" /></svg>
}
export function IconeTampinha() {
    return <svg {...base}><circle cx="12" cy="12" r="8" /><circle cx="12" cy="12" r="4" /></svg>
}
export function IconeGota() {
    return <svg {...base}><path d="M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z" /></svg>
}
export function IconeCoracao() {
    return <svg {...base}><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z" /></svg>
}
