import type { ConquistaTime, PatrocinadorTime, Treino } from '../types/site'

/**
 * Profile of each team, by team id (sport + naipe, e.g. "basquete-feminino"; mixed teams have only the sport,
 * e.g. "tenis"). Source: bios, captions, images and highlights of the Instagram profiles of the teams and of the LEU,
 * read on 23 and 24/12/2026; the "sobre" texts were written with AI from them and need to be reviewed with each
 * team. To fill in or fix a team, edit its entry:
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
        sobre: 'Equipe masculina de basquete da Engenharia Unicamp, campeã do CUC 2026.1, da Série E do NDU em 2025 e do JUC 2023. Em 2026, garantiu o acesso à Série C do NDU com o 3º lugar na Série D.',
        conquistas: [
            c(2026, 'NDU Série D (2026.2)', '3º lugar (acesso à Série C)'), c(2026, 'CUC (2026.1)', 'Campeão'), c(2025, 'NDU Série E (2025.2)', 'Campeão'), c(2025, 'CUC (2025.1)', 'Vice-campeão'),
            c(2023, 'JUC', 'Campeão'), c(2023, 'Calouríadas', 'Campeão'), c(2022, 'Calouríadas', 'Vice-campeão'), c(2018, 'TUC (2018.2)', 'Campeão'),
        ],
        treinos: [{ dias: 'Segundas e quartas', horario: 'das 20h30 às 22h', local: '' }],
    },
    'basquete-feminino': {
        instagram: 'bascatsleu',
        sobre: 'Equipe feminina de basquete da Liga das Engenharias da Unicamp, vice-campeã da LAAI em 2018 e 2019 e aberta a novas atletas.',
        conquistas: [c(2019, 'LAAI', 'Vice-campeã'), c(2018, 'LAAI', 'Vice-campeã')],
    },
    'futsal-masculino': {
        instagram: 'futleu',
        patrocinadores: [patrocinadores.dessotti, patrocinadores.norven],
        sobre: 'Time de futsal masculino da Engenharia Unicamp. No NDU, saiu da Série F em 2024 e garantiu o acesso à Série A com o 3º lugar na Série B em 2026.2. Também foi campeão do JUC 2023 e bicampeão da LAAI (2018 e 2019).',
        conquistas: [
            c(2026, 'NDU Série B (2026.2)', '3º lugar (acesso à Série A)'), c(2025, 'NDU Série C (2025.2)', 'Vice-campeão'), c(2025, 'NDU Série D (2025.1)', 'Vice-campeão'), c(2024, 'NDU Série E (2024.2)', 'Vice-campeão'),
            c(2024, 'NDU Série F (2024.1)', 'Campeão'), c(2024, 'Calouríadas', 'Vice-campeão'), c(2023, 'JUC (Série Ouro)', 'Campeão'), c(2023, 'Calouríadas', 'Campeão'),
            c(2023, 'Intercamp', 'Campeão'), c(2019, 'LAAI', 'Campeão'), c(2018, 'LAAI', 'Campeão'), c(2018, 'Olimpíadas da Unicamp', 'Campeão'),
            c(2016, 'TUSCA', '3º lugar'), c(2014, 'Olimpíadas da Unicamp', 'Campeão'), c(2014, 'JUESP-FUPE', 'Vice-campeão'),
        ],
    },
    'futsal-feminino': {
        instagram: 'futfemleu',
        sobre: 'Time de futsal feminino da Engenharia Unicamp, tetracampeão das Olimpíadas da Unicamp (2015 a 2018), campeão do Integramix 2024 e da Série E do NDU em 2025.1. As atletas também conquistaram o futebol de campo da TUSCA 2024.',
        conquistas: [
            c(2025, 'NDU Série E (2025.1)', 'Campeã'), c(2024, 'Integramix', 'Campeã'), c(2024, 'TUSCA (futebol de campo)', 'Campeã'), c(2022, 'TUSCA', 'Vice-campeã'),
            c(2022, 'Calouríadas', 'Campeã'), c(2019, 'TUC (2019.2)', 'Vice-campeã'), c(2019, 'TUC (2019.1)', 'Campeã'), c(2019, 'LAAI', 'Campeã'),
            c(2018, 'Olimpíadas da Unicamp', 'Campeã'), c(2018, 'TUSCA', 'Vice-campeã'), c(2018, 'LAAI', 'Vice-campeã'), c(2017, 'Olimpíadas da Unicamp', 'Campeã'),
            c(2017, 'CUPA', 'Vice-campeã'), c(2016, 'Olimpíadas da Unicamp', 'Campeã'), c(2016, 'Jogos Universitários G6', 'Vice-campeã'), c(2015, 'Olimpíadas da Unicamp', 'Campeã'),
            c(2014, 'Engenharíadas', 'Vice-campeã'), c(2010, 'TUSCA', 'Vice-campeã'),
        ],
    },
    'futebol-de-campo-masculino': {
        instagram: 'futcampo_leu',
        patrocinadores: [patrocinadores.dessotti, patrocinadores.efecta, patrocinadores.lavateriaFast, patrocinadores.kacyumara],
        cheers: 'https://cheers.com.br/pagina/futebol-engenharia-unicamp~13407',
        sobre: 'Time de futebol de campo da Liga das Engenharias da Unicamp, campeão da TUSCA em 2022 e 2026, da Copa Barão 2024 e da Copa FEF 2025.',
        conquistas: [
            c(2026, 'TUSCA', 'Campeão'), c(2025, 'Copa FEF', 'Campeão'), c(2024, 'Copa Barão', 'Campeão'), c(2022, 'TUSCA', 'Campeão'),
            c(2022, 'TUF', 'Vice-campeão'), c(2019, 'LAAI', 'Campeão'), c(2018, 'LAAI', 'Campeão'), c(2018, 'TUSCA', 'Vice-campeão'),
        ],
    },
    'handebol-masculino': {
        instagram: 'handleu_masc',
        patrocinadores: [patrocinadores.buritiTech, patrocinadores.joinT, patrocinadores.beltrame, patrocinadores.arcoponte, patrocinadores.lavateriaFast],
        sobre: 'O HandLeu chegou à Série A do NDU depois de quatro acessos seguidos, com títulos nas Séries E, D e C, e ficou em 3º lugar na estreia na divisão principal. Também é campeão da TUSCA e das Olimpíadas da Unicamp de 2024.',
        conquistas: [
            c(2026, 'NDU Série A (2026.2)', '3º lugar'), c(2026, 'NDU Série B (2026.1)', '3º lugar'), c(2025, 'NDU Série C (2025.2)', 'Campeão'), c(2025, 'NDU Série D (2025.1)', 'Campeão'),
            c(2024, 'NDU Série E (2024.2)', 'Campeão'), c(2024, 'TUSCA', 'Campeão'), c(2024, 'Olimpíadas da Unicamp', 'Campeão'), c(2024, 'Calouríadas', 'Campeão'),
            c(2023, 'JUC', 'Campeão'), c(2023, 'Calouríadas', 'Campeão'), c(2022, 'TUC', 'Campeão'), c(2018, 'Olimpíadas da Unicamp', 'Campeão'),
            c(2018, 'LAAI', 'Vice-campeão'),
        ],
    },
    'handebol-feminino': {
        instagram: 'handleu_fem',
        patrocinadores: [patrocinadores.redePimenta],
        sobre: 'Time de handebol feminino da Engenharia Unicamp, campeão do TUC em 2019, 2022, 2024, 2025 e 2026 e da Série C do NDU em 2026.2. Soma ainda o título da TUSCA 2018 e os vice-campeonatos da TUSCA em 2023 e 2026.',
        conquistas: [
            c(2026, 'NDU Série C (2026.2)', 'Campeã'), c(2026, 'NDU Série D (2026.1)', '3º lugar'), c(2026, 'TUC', 'Campeã'), c(2026, 'TUSCA', 'Vice-campeã'),
            c(2025, 'TUC', 'Campeã'), c(2025, 'LHI (Série Prata)', '3º lugar'), c(2024, 'TUC', 'Campeã'), c(2024, 'Olimpíadas da Unicamp', 'Campeã'),
            c(2023, 'JUC', 'Campeã'), c(2023, 'TUSCA', 'Vice-campeã'), c(2022, 'TUC', 'Campeã'), c(2022, 'Olimpíadas da Unicamp', 'Vice-campeã'),
            c(2019, 'TUC', 'Campeã'), c(2019, 'LAAI', 'Campeã'), c(2019, 'Olimpíadas da Unicamp', 'Campeã'), c(2018, 'TUSCA', 'Campeã'),
            c(2018, 'Olimpíadas da Unicamp', 'Vice-campeã'), c(2018, 'LAAI', 'Vice-campeã'), c(2015, 'Olimpíadas da Unicamp', 'Campeã'),
        ],
    },
    'volei-masculino': {
        instagram: 'voleimascleu',
        patrocinadores: [patrocinadores.lavateriaFast],
        sobre: 'Equipe de vôlei masculino da LEU, campeã da TUSCA e do Engenharíadas em 2014 e do TUC em 2019, 2022 e 2025. Em 2026, venceu o Campeonato Paulista Universitário no vôlei de praia.',
        conquistas: [
            c(2026, 'CPU (vôlei de praia)', 'Campeão'), c(2025, 'TUSCA', '3º lugar'), c(2025, 'TUC', 'Campeão'), c(2024, 'Copa Sesc (vôlei de areia)', 'Campeão'),
            c(2023, 'JUC', 'Campeão'), c(2022, 'TUSCA', 'Vice-campeão'), c(2022, 'TUC', 'Campeão'), c(2022, 'Calouríadas', 'Campeão'),
            c(2022, 'InterCampi', 'Campeão'), c(2019, 'TUC', 'Campeão'), c(2018, 'Olimpíadas da Unicamp', 'Campeão'), c(2018, 'LAAI', 'Vice-campeão'),
            c(2014, 'TUSCA', 'Campeão'), c(2014, 'JUESP-FUPE (etapa de Campinas)', 'Campeão'), c(2014, 'Engenharíadas', 'Campeão'), c(2014, 'Engenharíadas (vôlei de areia)', 'Campeão'),
        ],
    },
    'volei-feminino': {
        instagram: 'voleifemleu',
        patrocinadores: [patrocinadores.lavateriaFast],
        sobre: 'Equipe feminina de vôlei da LEU, bicampeã das Calouríadas (2023 e 2024) e 3º lugar na TUSCA 2026.',
        conquistas: [
            c(2026, 'TUSCA', '3º lugar'), c(2026, 'CUV', 'Vice-campeã'), c(2026, 'TUC', 'Vice-campeã'), c(2025, 'CUV', '3º lugar'),
            c(2024, 'Calouríadas', 'Campeã'), c(2024, 'Olimpíadas da Unicamp (vôlei de areia)', 'Vice-campeã'), c(2023, 'Calouríadas', 'Campeã'), c(2023, 'JUC', 'Vice-campeã'),
            c(2022, 'TUC', 'Vice-campeã'), c(2019, 'Olimpíadas da Unicamp', 'Campeã'), c(2019, 'TUC', 'Campeã'), c(2019, 'LAAI', 'Vice-campeã'),
            c(2018, 'TUSCA', '3º lugar'), c(2018, 'TUSCA (vôlei de areia)', 'Vice-campeã'), c(2018, 'LAAI', 'Vice-campeã'), c(2018, 'LAAI (vôlei de areia)', 'Campeã'),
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
        sobre: 'Equipe de tênis da LEU, com atletas no masculino e no feminino. Ficou em 3º lugar nos dois naipes na TUSCA 2026 e foi vice-campeã da TUSCA 2024 no feminino.',
        conquistas: [
            c(2026, 'TUSCA (masculino)', '3º lugar'), c(2026, 'TUSCA (feminino)', '3º lugar'), c(2024, 'TUSCA (feminino)', 'Vice-campeã'), c(2024, 'TUC', '3º lugar'),
            c(2019, 'LAAI (feminino)', 'Vice-campeã'), c(2018, 'TUSCA (feminino)', 'Vice-campeã'), c(2018, 'LAAI (masculino)', 'Vice-campeã'), c(2015, 'TUSCA (masculino)', 'Campeã'),
        ],
    },
    'tenis-de-mesa': {
        instagram: 'tenisdemesaleu',
        sobre: 'Time de tênis de mesa da Engenharia Unicamp, campeão da TUSCA 2015 no feminino e da LAAI 2018 no masculino.',
        conquistas: [c(2018, 'LAAI (masculino)', 'Campeã'), c(2018, 'LAAI (feminino)', 'Vice-campeã'), c(2015, 'TUSCA (feminino)', 'Campeã')],
    },
    xadrez: {
        instagram: 'xadrez_leu',
        sobre: 'Equipe de xadrez da Engenharia Unicamp, vice-campeã da TUSCA em 2018 e 2023 e campeã do Engenharíadas online de 2021.',
        conquistas: [c(2023, 'TUSCA', 'Vice-campeã'), c(2021, 'Engenharíadas (online)', 'Campeã'), c(2018, 'TUSCA', 'Vice-campeã')],
    },
    atletismo: {
        instagram: 'atletismoleu',
        sobre: 'Equipe de atletismo da LEU, bicampeã da LAAI (2018 e 2019). Na TUSCA 2026, trouxe um ouro e seis pratas no feminino.',
        conquistas: [
            c(2026, 'TUSCA (salto triplo feminino)', 'Campeã'), c(2026, 'TUSCA (revezamento 4x100 m feminino)', 'Vice-campeã'), c(2026, 'TUSCA (revezamento 4x400 m feminino)', 'Vice-campeã'), c(2026, 'TUSCA (salto em distância feminino)', 'Vice-campeã'),
            c(2026, 'TUSCA (100 m feminino)', 'Vice-campeã'), c(2026, 'TUSCA (1500 m feminino)', 'Vice-campeã'), c(2026, 'TUSCA (5000 m feminino)', 'Vice-campeã'), c(2019, 'LAAI', 'Campeã'),
            c(2018, 'LAAI', 'Campeã'), c(2018, 'Olimpíadas da Unicamp (feminino)', 'Campeã'), c(2018, 'Olimpíadas da Unicamp (masculino)', 'Campeã'), c(2018, 'TUSCA (masculino)', 'Vice-campeã'),
            c(2018, 'TUSCA (feminino)', '3º lugar'),
        ],
        treinos: [{ dias: 'Segundas e quartas', horario: 'das 20h20 às 22h', local: '' }],
    },
    natacao: {
        instagram: 'natacao.leu',
        sobre: 'Equipe de natação da Liga das Engenharias da Unicamp.',
        conquistas: [c(2018, 'Olimpíadas da Unicamp (masculino)', 'Campeã'), c(2018, 'TUSCA (masculino)', '3º lugar')],
    },
    judo: {
        instagram: 'judo.leu',
        sobre: 'Equipe de judô da Engenharia Unicamp, aberta a quem quer começar a treinar na Unicamp.',
        conquistas: [c(2018, 'TUSCA (feminino)', '3º lugar'), c(2018, 'LAAI (masculino)', '3º lugar'), c(2014, 'TUSCA', '3º lugar'), c(2014, 'Engenharíadas', 'Vice-campeã')],
    },
    // The file lists Cybears as "Masculino"; on the site it is one mixed team.
    cybears: {
        instagram: 'leu.cybears',
        sobre: 'Equipe de e-sports da Engenharia Unicamp, com a equipe irmã Polares (@cyb.polares). Em 2023, venceu a TUSCA no CS2, no Valorant e no FIFA.',
        conquistas: [
            c(2025, 'TUSCA (LoL inclusivo)', 'Campeã'), c(2025, 'TUSCA (LoL misto)', 'Vice-campeã'), c(2023, 'TUSCA (CS2)', 'Campeã'), c(2023, 'TUSCA (Valorant)', 'Campeã'),
            c(2023, 'TUSCA (FIFA)', 'Campeã'), c(2022, 'TUSCA (CS:GO)', 'Vice-campeã'), c(2022, 'TUSCA (FIFA)', 'Vice-campeã'), c(2022, 'TUSCA (LoL feminino)', 'Vice-campeã'),
            c(2021, 'Engenharíadas (CS:GO, online)', 'Campeã'), c(2021, 'Engenharíadas (Valorant, online)', 'Campeã'), c(2021, 'Engenharíadas (LoL, online)', 'Campeã'), c(2021, 'Engenharíadas (FIFA, online)', 'Campeã'),
            c(2018, 'Olimpíadas da Unicamp (LoL)', '3º lugar'),
        ],
    },
}
