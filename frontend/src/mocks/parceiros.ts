import type { Parceiro, PropostaParceria } from '../types/site'

export const parceirosMock: Parceiro[] = [
    {
        id: 'cheers',
        tipo: 'patrocinador',
        nome: 'Cheers',
        segmento: 'Ingressos e produtos',
        logo: { url: '/parceiros/cheers.webp', alt: 'Logo da Cheers', proporcao: 277 / 57 },
        fundo: '#DC0100',
        frase: 'Site de venda de ingressos e produtos feito para o público universitário. É por lá que a LEU e as atléticas vendem ingressos e produtos.',
        detalhe: 'Venda online',
        site: 'https://cheers.com.br/pagina/leu-liga-das-engenharias-da-unicamp~101',
    },
    {
        id: 'cinetica',
        tipo: 'patrocinador',
        nome: 'Cinética Fitness',
        segmento: 'Academia',
        logo: { url: '/parceiros/cinetica.webp', alt: 'Logo da Cinética Fitness', proporcao: 480 / 172 },
        fundo: '#0A0A0A',
        frase: 'Academia perto do campus da Unicamp, com musculação, aulas coletivas, treino funcional, bike e corrida.',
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
        frase: 'Lavanderia de autosserviço: você leva a roupa, usa as máquinas de lavar e secar e volta para casa com tudo pronto. Também apoia alguns times da LEU.',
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
        frase: 'Marca de energético conhecida por apoiar atletas e eventos esportivos.',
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
