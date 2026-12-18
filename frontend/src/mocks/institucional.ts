import type { ContatosLeu, Documento, Evento, ImagensSite, MarcoTimeline, NumerosAlcance } from '../types/site'

export const eventosMock: Evento[] = [
    { slug: 'jubileu', nome: 'JubiLEU', proximaEdicao: null },
    { slug: 'copas', nome: 'Copas', campeaAtual: null },
    { slug: 'tusca', nome: 'TUSCA', proximaEdicao: null, cidade: null },
]

export const timelineMock: MarcoTimeline[] = [
    { id: 'm1', ano: 2005, titulo: 'Fundação da LEU', descricao: '[Descrição curta.]', destaque: true },
    { id: 'm2', ano: 2008, titulo: 'Primeira Copa Eng', descricao: '[Descrição curta.]', destaque: true },
    { id: 'm3', ano: 2010, titulo: 'Primeira Copa Bixo', descricao: '[Descrição curta.]', destaque: false },
    { id: 'm4', ano: 2014, titulo: '[Marco]', descricao: '[Descrição curta.]', destaque: true },
    { id: 'm5', ano: 2019, titulo: 'Criação do JubiLEU', descricao: '[Descrição curta.]', destaque: true },
    { id: 'm6', ano: 2027, titulo: 'App LEU', descricao: '[Descrição curta.]', destaque: true },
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

export const imagensSiteMock: ImagensSite = {
    heroLeu: null,
    heroSocial: null,
    torcida: null,
}
