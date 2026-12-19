import type { ContatosLeu, Documento, Evento, ImagensSite, MarcoTimeline, NumerosAlcance } from '../types/site'

export const eventosMock: Evento[] = [
    { slug: 'jubileu', nome: 'JubiLEU', proximaEdicao: '2027-03-08' },
    { slug: 'copas', nome: 'Copas', campeaAtual: 'AAAMEC' },
    { slug: 'tusca', nome: 'TUSCA', proximaEdicao: '2027-10-01', cidade: 'São Carlos' },
]

export const timelineMock: MarcoTimeline[] = [
    { id: 'm0', ano: 1987, titulo: 'LEU na TUSCA', descricao: 'Antes mesmo da fundação oficial, as engenharias da Unicamp já disputavam a TUSCA juntas.', destaque: true },
    { id: 'm1', ano: 2005, titulo: 'Fundação da LEU', descricao: 'Depois de anos de estrada, a liga é oficialmente fundada em 28 de janeiro.', destaque: true },
    { id: 'm2', ano: 2008, titulo: 'Primeira Copa Eng', descricao: 'As atléticas passam a se enfrentar em um campeonato próprio, aberto a todos os alunos.', destaque: true },
    { id: 'm3', ano: 2010, titulo: 'Primeira Copa Bixo', descricao: 'Os calouros ganham uma copa só deles para estrear com a camisa da atlética.', destaque: true },
    { id: 'm4', ano: 2019, titulo: 'Criação do JubiLEU', descricao: 'Dinâmicas, provas e o caça passam a receber os calouros e integrar as atléticas.', destaque: true },
    { id: 'm5', ano: 2027, titulo: 'App LEU', descricao: 'Atléticas, times, eventos e Club LEU reunidos em um só lugar.', destaque: true },
]

export const documentosMock: Documento[] = [
    { id: 'd1', titulo: 'Estatuto LEU', tipo: 'estatuto', url: '#', publicadoEm: '2026-01-01' },
    { id: 'd2', titulo: '[Regulamento das Copas]', tipo: 'regulamento', url: '#', publicadoEm: '2026-01-01' },
    { id: 'd3', titulo: '[Regulamento do JubiLEU]', tipo: 'regulamento', url: '#', publicadoEm: '2026-01-01' },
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
    comissaoAcolhedora: { email: undefined, instagram: undefined },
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
        url: '/fotos/hero-leu-16x9.jpg',
        alt: '[Descrição da foto de capa da página LEU]',
        proporcao: 16 / 9,
        variantes: [
            { larguraMax: 639, url: '/fotos/hero-leu-9x16.jpg', proporcao: 9 / 16 },
            { larguraMax: 959, url: '/fotos/hero-leu-3x4.jpg', proporcao: 3 / 4 },
        ],
    },
    heroSocial: {
        url: '/fotos/hero-social-16x9.jpg',
        alt: '[Descrição da foto de capa da página Social]',
        proporcao: 16 / 9,
        variantes: [{ larguraMax: 639, url: '/fotos/hero-social-4x5.jpg', proporcao: 4 / 5 }],
    },
    torcida: { url: '/fotos/torcida-4x5.jpg', alt: '[Descrição da foto da torcida]', proporcao: 4 / 5 },
}
