import type { ClubLeuOferta, Parceiro, PropostaParceria } from '../types/site'

export const parceirosMock: Parceiro[] = [
    { id: 'master-1', tipo: 'patrocinador', cota: 'master', nome: '[Patrocinador Master]', logo: null, frase: '[Frase sobre a empresa.]', site: '#' },
    { id: 'master-2', tipo: 'patrocinador', cota: 'master', nome: '[Patrocinador Master]', logo: null, frase: '[Frase sobre a empresa.]', site: '#' },
    { id: 'apoio-1', tipo: 'patrocinador', cota: 'apoio', nome: '[Apoio]', logo: null },
    { id: 'apoio-2', tipo: 'patrocinador', cota: 'apoio', nome: '[Apoio]', logo: null },
    { id: 'apoio-3', tipo: 'patrocinador', cota: 'apoio', nome: '[Apoio]', logo: null },
    { id: 'apoio-4', tipo: 'patrocinador', cota: 'apoio', nome: '[Apoio]', logo: null },
    { id: 'ben-1', tipo: 'beneficio', categoria: 'academia', nome: '[Academia]', logo: null, descontoPercentual: null, endereco: '[Endereço]' },
    { id: 'ben-2', tipo: 'beneficio', categoria: 'alimentacao', nome: '[Restaurante]', logo: null, descontoPercentual: null, endereco: '[Endereço]' },
    { id: 'ben-3', tipo: 'beneficio', categoria: 'saude', nome: '[Clínica]', logo: null, descontoPercentual: null, site: '[site]' },
    { id: 'ben-4', tipo: 'beneficio', categoria: 'bares', nome: '[Bar]', logo: null, descontoPercentual: null, endereco: '[Endereço]' },
    { id: 'ben-5', tipo: 'beneficio', categoria: 'servicos', nome: '[Serviço]', logo: null, descontoPercentual: null, site: '[site]' },
    {
        id: 'outro-1',
        tipo: 'outro',
        tipoOutro: 'projeto_social',
        nome: 'Operação Natal',
        logo: null,
        frase: 'Projeto de doação de presentes para crianças no fim do ano.',
        link: '#',
    },
    { id: 'outro-2', tipo: 'outro', tipoOutro: 'entidade', nome: '[Entidade]', logo: null, frase: '[Frase sobre a parceria.]', link: '#' },
]

export const propostaParceriaMock: PropostaParceria = {
    ano: 2027,
    cotas: [
        { id: 'master', nome: 'Master', contrapartidas: ['[Contrapartida]', '[Contrapartida]', '[Contrapartida]'] },
        { id: 'apoio', nome: 'Apoio', contrapartidas: ['[Contrapartida]', '[Contrapartida]'] },
        { id: 'club', nome: 'Club LEU', contrapartidas: ['[Contrapartida]', '[Contrapartida]'] },
    ],
    midiaKitUrl: '#',
}

export const clubLeuMock: ClubLeuOferta = { preco: null, periodo: '[período]' }
