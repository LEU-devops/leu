import type { Parceiro, PropostaParceria } from '../types/site'

export const parceirosMock: Parceiro[] = [
    {
        id: 'lavateria',
        tipo: 'patrocinador',
        nome: 'Lavateria',
        logo: null,
        icone: 'lavanderia',
        frase: 'Lavanderia autosserviço, com máquinas de lavar e secar para o cliente usar por conta própria. A unidade parceira fica na Av. Albino José Barbosa de Oliveira, em Barão Geraldo.',
        ajuste: 'cobrir',
        site: 'https://www.instagram.com/lavateriaoficial/',
    },
    {
        id: 'cheers',
        tipo: 'patrocinador',
        nome: 'Cheers',
        logo: null,
        icone: 'ingresso',
        frase: 'Plataforma de venda de ingressos, produtos e kits para atléticas, ligas e eventos universitários. É por ela que a LEU e as atléticas vendem ingressos e produtos.',
        ajuste: 'cobrir',
        site: 'https://cheers.com.br/pagina/leu-liga-das-engenharias-da-unicamp~101',
    },
    {
        id: 'cinetica',
        tipo: 'patrocinador',
        nome: 'Cinética Fitness',
        logo: null,
        icone: 'academia',
        frase: 'Academia em Barão Geraldo, perto da Unicamp, com musculação, aulas coletivas, funcional, bike e corrida.',
        ajuste: 'cobrir',
        site: 'https://www.instagram.com/cineticafitness/',
    },
    {
        id: 'redbull',
        tipo: 'patrocinador',
        nome: 'Red Bull',
        logo: null,
        icone: 'energia',
        frase: 'Marca de bebida energética conhecida pelo apoio a atletas e eventos esportivos.',
        ajuste: 'conter',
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
