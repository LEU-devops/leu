import type { ContatosLeu, Evento, ImagensSite, NumerosAlcance } from '../types/site'

export const eventosMock: Evento[] = [
    { slug: 'jubileu', nome: 'JubiLEU', proximaEdicao: '2027-03-08' },
    { slug: 'copas', nome: 'Copas', campeaAtual: 'AAAMEC' },
    { slug: 'tusca', nome: 'TUSCA', proximaEdicao: '2027-10-01', cidade: 'São Carlos' },
]

export const numerosAlcanceMock: NumerosAlcance = {
    alunos: null,
    seguidoresInstagram: null,
    pessoasTusca: null,
}

export const contatosMock: ContatosLeu = {
    instagram: 'leu.unicamp',
    endereco: 'Av. Albert Einstein, 400, Cidade Universitária, Campinas-SP',
    esportes: undefined,
    grupoTorcida: undefined,
}

/**
 * Files in public/fotos; the suffix is the recommended aspect ratio. Photos are cropped to fill, so
 * keep the subject near the centre. Each `variantes` entry is the crop used on screens up to
 * larguraMax px (640 = phones, 960 = tablets); `url` is the desktop one. Replace a file keeping its
 * name, or point the url to a new one.
 */
export const imagensSiteMock: ImagensSite = {
    heroLeu: {
        url: '/fotos/hero-leu-16x9.webp',
        alt: '[Descrição da foto de capa da página LEU]',
        proporcao: 16 / 9,
        variantes: [
            { larguraMax: 639, url: '/fotos/hero-leu-9x16.webp', proporcao: 9 / 16 },
            { larguraMax: 959, url: '/fotos/hero-leu-3x4.webp', proporcao: 3 / 4 },
        ],
    },
    heroSocial: {
        url: '/fotos/hero-social-16x9.webp',
        alt: '[Descrição da foto de capa da página Social]',
        proporcao: 16 / 9,
        variantes: [{ larguraMax: 639, url: '/fotos/hero-social-4x5.webp', proporcao: 4 / 5 }],
    },
    torcida: { url: '/fotos/torcida-4x5.webp', alt: '[Descrição da foto da torcida]', proporcao: 4 / 5 },
}
