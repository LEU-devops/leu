import type { ContatosLeu, Evento, ImagensSite, NumerosAlcance } from '../types/site'

export const eventosMock: Evento[] = [
    { slug: 'jubileu', nome: 'JUBILEU', proximaEdicao: '2027-03-08' },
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
        url: '/capa.webp',
        alt: 'Atleta de basquete da Engenharia Unicamp girando a bola no dedo',
        proporcao: 2560 / 1045,
        variantes: [{ larguraMax: 767, url: '/capa-mobile.webp', proporcao: 1080 / 2024 }],
    },
    heroSocial: {
        url: '/fotos/social-gestao.webp',
        alt: 'Sete pessoas da LEU sentadas no chão do ginásio com dois troféus, e o Ursão, o mascote, em pé atrás delas',
        proporcao: 2048 / 1365,
        variantes: [{ larguraMax: 767, url: '/fotos/social-gestao-celular.webp', proporcao: 901 / 1365 }],
    },
    torcida: null,
}
