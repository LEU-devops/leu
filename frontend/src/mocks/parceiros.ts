import type { Parceiro, PropostaParceria } from '../types/site'

export const parceirosMock: Parceiro[] = [
    {
        id: 'cheers',
        tipo: 'patrocinador',
        nome: 'Cheers',
        segmento: 'Ingressos e produtos',
        logo: { url: '/parceiros/cheers.webp', alt: 'Logo da Cheers', proporcao: 277 / 57 },
        fundo: '#DC0100',
        frase: 'Plataforma de venda de ingressos, produtos e kits para atléticas, ligas e eventos universitários. É por ela que a LEU e as atléticas vendem ingressos e produtos.',
        detalhe: 'Venda online',
        site: 'https://cheers.com.br/pagina/leu-liga-das-engenharias-da-unicamp~101',
    },
    {
        id: 'cinetica',
        tipo: 'patrocinador',
        nome: 'Cinética Fitness',
        segmento: 'Academia',
        logo: { url: '/parceiros/cinetica.webp', alt: 'Logo da Cinética Fitness', proporcao: 480 / 172 },
        fundo: '#0E0E0E',
        frase: 'Academia com musculação, aulas coletivas, treino funcional, bike e corrida, perto do campus da Unicamp.',
        detalhe: 'Barão Geraldo, Campinas',
        site: 'https://www.instagram.com/cineticafitness/',
    },
    {
        id: 'lavateria',
        tipo: 'patrocinador',
        nome: 'Lavateria',
        segmento: 'Lavanderia',
        logo: { url: '/parceiros/lavateria.webp', alt: 'Logo da Lavateria Fast', proporcao: 288 / 93 },
        fundo: '#FFFFFF',
        frase: 'Lavanderia de autosserviço, com máquinas de lavar e secar para o cliente usar por conta própria.',
        detalhe: 'Av. Albino José Barbosa de Oliveira, Barão Geraldo',
        site: 'https://www.instagram.com/lavateriaoficial/',
    },
    {
        id: 'redbull',
        tipo: 'patrocinador',
        nome: 'Red Bull',
        segmento: 'Bebidas',
        logo: { url: '/parceiros/redbull.webp', alt: 'Logo da Red Bull', proporcao: 480 / 291 },
        fundo: '#FFFFFF',
        frase: 'Fabricante de bebida energética, com atuação no apoio a atletas e a eventos esportivos.',
        site: 'https://www.instagram.com/redbullbr/',
    },
    { id: 'ben-1', tipo: 'beneficio', categoria: 'academia', nome: '[Academia]', logo: null, descontoPercentual: null, endereco: '[Endereço]' },
    { id: 'ben-2', tipo: 'beneficio', categoria: 'alimentacao', nome: '[Restaurante]', logo: null, descontoPercentual: null, endereco: '[Endereço]' },
    { id: 'ben-3', tipo: 'beneficio', categoria: 'saude', nome: '[Clínica]', logo: null, descontoPercentual: null, site: '[site]' },
    { id: 'ben-4', tipo: 'beneficio', categoria: 'bares', nome: '[Bar]', logo: null, descontoPercentual: null, endereco: '[Endereço]' },
    { id: 'ben-5', tipo: 'beneficio', categoria: 'servicos', nome: '[Serviço]', logo: null, descontoPercentual: null, site: '[site]' },
    { id: 'outro-2', tipo: 'outro', tipoOutro: 'entidade', nome: '[Entidade]', logo: null, frase: '[Frase sobre a parceria.]', link: '#' },
]

export const propostaParceriaMock: PropostaParceria = {
    ano: 2027,
    cotas: [
        { id: 'master', nome: 'Master', contrapartidas: ['[Contrapartida]', '[Contrapartida]', '[Contrapartida]'] },
        { id: 'apoio', nome: 'Apoio', contrapartidas: ['[Contrapartida]', '[Contrapartida]'] },
    ],
    midiaKitUrl: '#',
}
