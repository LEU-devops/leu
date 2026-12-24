import type { ConquistaTime, PatrocinadorTime, Treino } from '../types/site'

/**
 * Profile of each team, by team id (sport + naipe, e.g. "basquete-feminino"; mixed teams have only the sport,
 * e.g. "tenis"). Source: bios and captions of the teams' Instagram profiles (21/12/2026); the "sobre" texts were
 * written with AI from them and need to be reviewed with each team. To fill in or fix a team, edit its entry:
 * `conquistas` take { ano, competicao, colocacao } (ano can be null) and `treinos` take { dias, horario, local }.
 */
export interface PerfilTime {
    instagram?: string
    /** Store page on Cheers. */
    cheers?: string
    sobre: string
    conquistas: ConquistaTime[]
    treinos?: Treino[]
    patrocinadores?: PatrocinadorTime[]
}

const c = (ano: number | null, competicao: string, colocacao: string): ConquistaTime => ({ ano, competicao, colocacao })

/** Sponsors of the teams, each written once and reused in the teams below. */
const patrocinadores = {
    norven: { nome: 'Norven', area: 'Consultoria de dados e software', link: 'https://www.instagram.com/norven_br/', logo: '/parceiros/times/norven.webp', fundo: '#4D1894', preenche: true },
    lavateriaFast: { nome: 'Lavateria Fast Barão Geraldo', area: 'Lavanderia de autosserviço', link: 'https://www.instagram.com/lavateriafast.baraogeraldo/', logo: '/parceiros/times/lavateria-fast.webp', fundo: '#FFFFFF' },
    dessotti: { nome: 'Dessotti & Dessotti', area: 'Automação industrial', logo: '/parceiros/times/dessotti.webp', fundo: '#000000', preenche: true },
    efecta: { nome: 'Efecta Engenharia', area: 'Projetos de engenharia e arquitetura', link: 'https://www.instagram.com/efectaengenharia/', logo: '/parceiros/times/efecta.webp', fundo: '#6D6D6D', preenche: true },
    kacyumara: { nome: 'Kacyumara', area: 'Cama, mesa e banho', link: 'https://www.instagram.com/kacyumara/', logo: '/parceiros/times/kacyumara.webp', fundo: '#000000', preenche: true },
    buritiTech: { nome: 'BuritiTech Solutions', area: 'Consultoria e soluções de TI', link: 'https://www.instagram.com/burititechsolutions/', logo: '/parceiros/times/buriti-tech.webp', fundo: '#561917', preenche: true },
    joinT: { nome: 'Join-T Corpo e Movimento', area: 'Treinos e aulas', link: 'https://www.instagram.com/jointtreinamento/', logo: '/parceiros/times/join-t.webp', fundo: '#F4B11D', preenche: true },
    beltrame: { nome: 'Beltrame Engenharia', area: 'Engenharia', logo: '/parceiros/times/beltrame.webp', fundo: '#FFFFFF' },
    arcoponte: { nome: 'Arcoponte', area: 'Consultoria e projetos', logo: '/parceiros/times/arcoponte.webp', fundo: '#FFFFFF' },
    redePimenta: { nome: 'Rede Pimenta', area: 'Moradia em Barão Geraldo', link: 'https://www.instagram.com/redepimenta/', logo: '/parceiros/times/rede-pimenta.webp', fundo: '#FAF8EC' },
} satisfies Record<string, PatrocinadorTime>

export const perfisTimes: Record<string, PerfilTime> = {
    'basquete-masculino': {
        instagram: 'basqueteleu',
        patrocinadores: [patrocinadores.norven, patrocinadores.lavateriaFast],
        sobre: 'Equipe masculina de basquete da Engenharia Unicamp, campeã do CUC 2026.1 e da Série E do NDU em 2025. Em 2026, garantiu o acesso à Série C do NDU com o 3º lugar na Série D.',
        conquistas: [c(2026, 'NDU Série D', '3º lugar (acesso à Série C)'), c(2026, 'CUC 2026.1', 'Campeão'), c(2025, 'NDU Série E', 'Campeão'), c(2025, 'CUC 2025.1', 'Vice-campeão')],
        treinos: [{ dias: 'Segundas e quartas', horario: 'das 20h30 às 22h', local: '' }],
    },
    'basquete-feminino': {
        instagram: 'bascatsleu',
        sobre: 'Equipe feminina de basquete da Liga das Engenharias da Unicamp, aberta a novas atletas.',
        conquistas: [],
    },
    'futsal-masculino': {
        instagram: 'futleu',
        patrocinadores: [patrocinadores.dessotti, patrocinadores.norven],
        sobre: 'Time de futsal masculino da Engenharia Unicamp, que disputa o NDU em São Paulo. Entre 2024 e 2025, foi da Série F à Série C, com um título e três vice-campeonatos.',
        conquistas: [c(2025, 'NDU Série C (2025.2)', 'Vice-campeão'), c(2025, 'NDU Série D (2025.1)', 'Vice-campeão'), c(2024, 'NDU Série E (2024.2)', 'Vice-campeão'), c(2024, 'NDU Série F (2024.1)', 'Campeão')],
    },
    'futsal-feminino': {
        instagram: 'futfemleu',
        sobre: 'Time de futsal feminino da Engenharia Unicamp, campeão da Série E do NDU em 2025.1 e do Integramix 2024. As atletas também conquistaram o futebol de campo da TUSCA 2024.',
        conquistas: [c(2025, 'NDU Série E (2025.1)', 'Campeã'), c(2024, 'Integramix', 'Campeã'), c(2024, 'TUSCA (futebol de campo)', 'Campeã')],
    },
    'futebol-de-campo-masculino': {
        instagram: 'futcampo_leu',
        patrocinadores: [patrocinadores.dessotti, patrocinadores.efecta, patrocinadores.lavateriaFast, patrocinadores.kacyumara],
        cheers: 'https://cheers.com.br/pagina/futebol-engenharia-unicamp~13407',
        sobre: 'Time de futebol de campo da Liga das Engenharias da Unicamp, campeão da TUSCA em 2022 e 2026 e da Copa Barão 2024.',
        conquistas: [c(2026, 'TUSCA', 'Campeão'), c(2024, 'Copa Barão', 'Campeão'), c(2022, 'TUSCA', 'Campeão'), c(2022, 'TUF', 'Vice-campeão')],
    },
    'handebol-masculino': {
        instagram: 'handleu_masc',
        patrocinadores: [patrocinadores.buritiTech, patrocinadores.joinT, patrocinadores.beltrame, patrocinadores.arcoponte, patrocinadores.lavateriaFast],
        sobre: 'O HandLeu chegou à Série A do NDU depois de quatro acessos seguidos, com títulos nas Séries E, D e C. Também é campeão da TUSCA 2024.',
        conquistas: [c(2026, 'NDU Série A (2026.2)', '3º lugar'), c(2026, 'NDU Série B (2026.1)', '3º lugar'), c(2025, 'NDU Série C', 'Campeão'), c(2024, 'TUSCA', 'Campeão'), c(null, 'NDU Série D', 'Campeão'), c(null, 'NDU Série E', 'Campeão')],
    },
    'handebol-feminino': {
        instagram: 'handleu_fem',
        patrocinadores: [patrocinadores.redePimenta],
        sobre: 'Time de handebol feminino da Engenharia Unicamp, tricampeão do TUC (2024, 2025 e 2026) e campeão da Série C do NDU em 2026.2. Soma ainda o título da TUSCA 2018 e os vice-campeonatos da TUSCA em 2023 e 2026.',
        conquistas: [
            c(2026, 'NDU Série C (2026.2)', 'Campeã'), c(2026, 'NDU Série D (2026.1)', '3º lugar'), c(2026, 'TUC', 'Campeã'), c(2026, 'TUSCA', 'Vice-campeã'),
            c(2025, 'TUC', 'Campeã'), c(2025, 'LHI', '3º lugar'), c(2024, 'TUC', 'Campeã'), c(2024, 'Olimpíadas da Unicamp', 'Campeã'),
            c(2023, 'TUSCA', 'Vice-campeã'), c(2022, 'Olimpíadas da Unicamp', 'Vice-campeã'), c(2018, 'TUSCA', 'Campeã'),
        ],
    },
    'volei-masculino': {
        instagram: 'voleimascleu',
        patrocinadores: [patrocinadores.lavateriaFast],
        sobre: 'Equipe de vôlei masculino da LEU, campeã da TUSCA, da FUPE e do Engenhas em 2014 e do TUC em 2019, 2022 e 2025. Ficou em 3º lugar na TUSCA 2025.',
        conquistas: [
            c(2025, 'TUSCA', '3º lugar'), c(2025, 'TUC', 'Campeão'), c(2023, 'JUC', 'Campeão'), c(2022, 'TUSCA', 'Vice-campeão'), c(2022, 'TUC', 'Campeão'),
            c(2019, 'TUC', 'Campeão'), c(2014, 'TUSCA', 'Campeão'), c(2014, 'FUPE', 'Campeão'), c(2014, 'Engenhas', 'Campeão'),
        ],
    },
    'volei-feminino': {
        instagram: 'voleifemleu',
        patrocinadores: [patrocinadores.lavateriaFast],
        sobre: 'Equipe feminina de vôlei da LEU, bicampeã das Calouríadas (2023 e 2024) e 3º lugar na TUSCA 2026.',
        conquistas: [
            c(2026, 'TUSCA', '3º lugar'), c(2026, 'CUV', 'Vice-campeã'), c(2026, 'TUC', 'Vice-campeã'), c(2025, 'CUV', '3º lugar'), c(2024, 'Calouríadas', 'Campeã'),
            c(2023, 'Calouríadas', 'Campeã'), c(2023, 'JUC', 'Vice-campeã'), c(2022, 'TUC', 'Vice-campeã'), c(2019, 'Olimpíadas', 'Campeã'), c(2019, 'TUC', 'Campeã'),
        ],
    },
    'beisebol-e-softbol': {
        instagram: 'bs_unicamp',
        sobre: 'Seleção da LEU e da LAU no beisebol e no softbol, campeã da TUSCA nas duas modalidades em 2019 e 2023. O beisebol também venceu a TUSCA em 2025 e 2026, e o softbol, em 2024. Não é preciso saber jogar para começar a treinar, e o time empresta o material.',
        conquistas: [
            c(2026, 'TUSCA (beisebol)', 'Campeã'), c(2026, 'Tunicamps (Chave Ouro)', '3º lugar'), c(2025, 'TUSCA (beisebol)', 'Campeã'), c(2025, 'TUSCA (softbol)', 'Vice-campeã'),
            c(2024, 'TUSCA (softbol)', 'Campeã'), c(2023, 'TUSCA (beisebol)', 'Campeã'), c(2023, 'TUSCA (softbol)', 'Campeã'), c(2023, 'FUPE (softbol)', 'Campeã'),
            c(2019, 'TUSCA (beisebol)', 'Campeã'), c(2019, 'TUSCA (softbol)', 'Campeã'), c(2019, 'FUPE 2019.1 (softbol)', 'Campeã'), c(2019, 'FUPE 2019.2 (softbol)', '3º lugar'),
            c(2019, 'LAAI (beisebol)', 'Campeã'), c(2019, 'LAAI (softbol)', 'Campeã'), c(2019, 'LPB (beisebol, Chave Ouro)', 'Vice-campeã'), c(2019, 'Torneio Mitsumori (softbol, veteranas)', 'Campeã'),
            c(2018, 'TUSCA (beisebol)', 'Campeã'), c(2018, 'LAAI (beisebol)', 'Vice-campeã'), c(2009, 'Intersoft (softbol)', 'Vice-campeã'),
        ],
        treinos: [{ dias: 'Segundas, quartas e sextas', horario: 'das 12h às 14h', local: 'no campo da FEF ou no gramado do IB' }],
    },
    tenis: {
        instagram: 'tenisleu',
        sobre: 'Equipe de tênis da LEU, com atletas no masculino e no feminino. Ficou em 3º lugar nos dois naipes na TUSCA 2026 e foi vice-campeã da TUSCA em 2024.',
        conquistas: [c(2026, 'TUSCA', '3º lugar (masculino e feminino)'), c(2024, 'TUSCA', 'Vice-campeã'), c(2024, 'TUC', '3º lugar'), c(2018, 'TUSCA', 'Vice-campeã')],
    },
    'tenis-de-mesa': {
        instagram: 'tenisdemesaleu',
        sobre: 'Time de tênis de mesa da Engenharia Unicamp.',
        conquistas: [],
    },
    xadrez: {
        instagram: 'xadrez_leu',
        sobre: 'Equipe de xadrez da Engenharia Unicamp, vice-campeã da TUSCA 2023.',
        conquistas: [c(2023, 'TUSCA', 'Vice-campeã')],
    },
    atletismo: {
        instagram: 'atletismoleu',
        sobre: 'Equipe de atletismo da LEU, que em 2026 disputou a TUSCA e a FUPE.',
        conquistas: [],
        treinos: [{ dias: 'Segundas e quartas', horario: 'das 20h20 às 22h', local: '' }],
    },
    natacao: {
        instagram: 'natacao.leu',
        sobre: 'Equipe de natação da Liga das Engenharias da Unicamp.',
        conquistas: [],
    },
    judo: {
        instagram: 'judo.leu',
        sobre: 'Equipe de judô da Engenharia Unicamp, aberta a quem quer começar a treinar na Unicamp.',
        conquistas: [],
    },
    // The file lists Cybears as "Masculino"; on the site it is one mixed team.
    cybears: {
        instagram: 'leu.cybears',
        sobre: 'Equipe de e-sports da Engenharia Unicamp, com a equipe irmã Polares (@cyb.polares).',
        conquistas: [],
    },
}
