import type { AcaoSocial, PostInstagram, TotaisSociais } from '../types/site'

export const acoesSociaisMock: AcaoSocial[] = [
    { id: 'a1', titulo: '[Arrecadação nas Copas]', data: '2026-05-10', foto: null, resultado: { valor: 0, unidade: 'kg arrecadados' } },
    { id: 'a2', titulo: '[Doação de sangue no JubiLEU]', data: '2026-08-22', foto: null, resultado: { valor: 0, unidade: 'doadores' } },
    { id: 'a3', titulo: '[Tampinhas na TUSCA]', data: '2026-11-14', foto: null, resultado: { valor: 0, unidade: 'kg arrecadados' } },
    { id: 'a4', titulo: '[Operação Natal]', data: '2026-12-12', foto: null, resultado: null },
    { id: 'a5', titulo: '[Ação de 2025]', data: '2025-09-20', foto: null, resultado: { valor: 0, unidade: 'kg arrecadados' } },
    { id: 'a6', titulo: '[Ação de 2024]', data: '2024-10-05', foto: null, resultado: null },
]

export const totaisSociaisMock: TotaisSociais = {
    alimentosKg: null,
    tampinhasKg: null,
    doadoresSangue: null,
    acoesSociais: null,
}

export const postsInstagramMock: PostInstagram[] = Array.from({ length: 6 }, (_, i) => ({
    id: `post-${i + 1}`,
    imagem: null,
    link: 'https://www.instagram.com/leu.unicamp/',
}))
