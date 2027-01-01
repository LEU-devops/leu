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
    norven: { nome: 'Norven', area: 'Consultoria de dados e software', logo: '/parceiros/times/norven.webp', fundo: '#4D1894', preenche: true },
    lavateriaFast: { nome: 'Lavateria Fast Barão Geraldo', area: 'Lavanderia de autosserviço', logo: '/parceiros/times/lavateria-fast.webp', fundo: '#FFFFFF' },
    dessotti: { nome: 'Dessotti & Dessotti', area: 'Automação industrial', logo: '/parceiros/times/dessotti.webp', fundo: '#000000', preenche: true },
    efecta: { nome: 'Efecta Engenharia', area: 'Projetos de engenharia e arquitetura', logo: '/parceiros/times/efecta.webp', fundo: '#6D6D6D', preenche: true },
    kacyumara: { nome: 'Kacyumara', area: 'Cama, mesa e banho', logo: '/parceiros/times/kacyumara.webp', fundo: '#000000', preenche: true },
    buritiTech: { nome: 'BuritiTech Solutions', area: 'Consultoria e soluções de TI', logo: '/parceiros/times/buriti-tech.webp', fundo: '#561917', preenche: true },
    joinT: { nome: 'Join-T Corpo e Movimento', area: 'Treinos e aulas', logo: '/parceiros/times/join-t.webp', fundo: '#F4B11D', preenche: true },
    beltrame: { nome: 'Beltrame Engenharia', area: 'Engenharia', logo: '/parceiros/times/beltrame.webp', fundo: '#FFFFFF' },
    arcoponte: { nome: 'Arcoponte', area: 'Consultoria e projetos', logo: '/parceiros/times/arcoponte.webp', fundo: '#FFFFFF' },
    redePimenta: { nome: 'Rede Pimenta', area: 'Moradia em Barão Geraldo', logo: '/parceiros/times/rede-pimenta.webp', fundo: '#FAF8EC' },
} satisfies Record<string, PatrocinadorTime>

export const perfisTimes: Record<string, PerfilTime> = {
    'basquete-masculino': {
        instagram: 'basqueteleu',
        patrocinadores: [patrocinadores.norven, patrocinadores.lavateriaFast],
        sobre: 'Somos o time masculino de basquete das engenharias da Unicamp. Ele só existe porque, duas noites por semana, alunos de cursos diferentes deixam os estudos de lado por uma hora e meia para se distrair e jogar cada vez melhor.\n\nA fase é boa, e a sala de troféus aqui embaixo mostra isso. Desde que entramos no Novo Desporto Universitário (NDU), campeonato que reúne atléticas de todo o estado de São Paulo a cada semestre, subimos de divisão dois anos seguidos. Também jogamos a TUSCA, em São Carlos, um dos maiores eventos esportivos universitários do país, e o Torneio Universitário de Campinas (TUC), contra equipes vizinhas. Pela FUPE, a federação paulista do esporte universitário, disputamos o Campeonato Paulista Universitário (CPU) e os Jogos Universitários Brasileiros (JUBs).\n\nTemos atletas de todos os níveis, e por isso os treinos são abertos a quem quiser participar. Venha conhecer o Basquete LEU: somos competitivos, mas o que mais marca o time é a diversão e a união.',
        conquistas: [
            c(2026, 'NDU Série D (2026.2)', '3º lugar (acesso à Série C)'), c(2026, 'CUC (2026.1)', 'Campeão'), c(2025, 'NDU Série E (2025.2)', 'Campeão'), c(2025, 'CUC (2025.1)', 'Vice-campeão'),
            c(2023, 'JUC', 'Campeão'), c(2023, 'Calouríadas', 'Campeão'), c(2022, 'Calouríadas', 'Vice-campeão'), c(2018, 'TUC (2018.2)', 'Campeão'),
        ],
        treinos: [{ dias: 'Segundas e quartas', horario: 'das 20h30 às 22h', local: '' }],
    },
    'basquete-feminino': {
        instagram: 'bascatsleu',
        sobre: 'Somos o time feminino de basquete das engenharias da Unicamp, conhecido como Bascats. A equipe reúne alunas de cursos diferentes, que treinam e competem juntas.\n\nEnfrentamos outras atléticas universitárias e já subimos ao pódio. Os resultados estão na sala de troféus aqui embaixo.\n\nO time procura novas jogadoras, tanto quem já tem experiência quanto quem deseja aprender. Para saber mais, chame no Instagram e venha conhecer as Bascats.',
        conquistas: [c(2019, 'LAAI', 'Vice-campeã'), c(2018, 'LAAI', 'Vice-campeã')],
    },
    'futsal-masculino': {
        instagram: 'futleu',
        patrocinadores: [patrocinadores.dessotti, patrocinadores.norven],
        sobre: 'Somos o time masculino de futsal das engenharias da Unicamp. O elenco reúne alunos de cursos que se enfrentam na COPA ENG, a competição interna da liga, e que jogam juntos no resto do ano.\n\nDisputamos o Novo Desporto Universitário (NDU), campeonato que reúne atléticas de todo o estado de São Paulo. Começamos na última divisão e fomos subindo até conquistar a vaga na primeira. Também participamos de torneios em Campinas e em São Carlos.\n\nVenha conhecer o futsal masculino da LEU. Para tirar dúvidas, chame no Instagram.',
        conquistas: [
            c(2026, 'NDU Série B (2026.2)', '3º lugar (acesso à Série A)'), c(2025, 'NDU Série C (2025.2)', 'Vice-campeão'), c(2025, 'NDU Série D (2025.1)', 'Vice-campeão'), c(2024, 'NDU Série E (2024.2)', 'Vice-campeão'),
            c(2024, 'NDU Série F (2024.1)', 'Campeão'), c(2024, 'Calouríadas', 'Vice-campeão'), c(2023, 'JUC (Série Ouro)', 'Campeão'), c(2023, 'Calouríadas', 'Campeão'),
            c(2023, 'Intercamp', 'Campeão'), c(2019, 'LAAI', 'Campeão'), c(2019, 'TUC (2019.1)', '3º lugar (LEU\u00a0B, time de base)'), c(2018, 'LAAI', 'Campeão'), c(2018, 'Olimpíadas da Unicamp', 'Campeão'),
            c(2016, 'TUSCA', '3º lugar'), c(2014, 'Olimpíadas da Unicamp', 'Campeão'), c(2014, 'JUESP-FUPE', 'Vice-campeão'),
        ],
    },
    'futsal-feminino': {
        instagram: 'futfemleu',
        sobre: 'Somos o time feminino de futsal das engenharias da Unicamp, formado por alunas de vários cursos. Estamos entre as equipes que mais conquistaram títulos para a LEU, a liga que reúne as atléticas de engenharia da universidade.\n\nJogamos competições da própria Unicamp e o Novo Desporto Universitário (NDU), campeonato com atléticas de todo o estado de São Paulo. Também participamos da TUSCA, a grande competição universitária de São Carlos, onde já fomos campeãs no futebol de campo, no gramado em vez da quadra.\n\nVenha conhecer o futsal feminino da LEU. Para falar com o time, mande uma mensagem no Instagram.',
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
        sobre: 'Somos o time de futebol de campo das engenharias da Unicamp. Jogamos no gramado, com onze atletas de cada lado.\n\nDisputamos a TUSCA, em São Carlos, uma das maiores competições universitárias do país, e já fomos campeões mais de uma vez. As demais conquistas estão na sala de troféus aqui embaixo.\n\nNovos jogadores entram por seletivas, anunciadas no Instagram. Quem quer torcer encontra os produtos do time na nossa loja na Cheers. Venha conhecer o futebol da LEU.',
        conquistas: [
            c(2026, 'TUSCA', 'Campeão'), c(2025, 'Copa FEF', 'Campeão'), c(2024, 'Copa Barão', 'Campeão'), c(2022, 'TUSCA', 'Campeão'),
            c(2022, 'TUF', 'Vice-campeão'), c(2019, 'LAAI', 'Campeão'), c(2018, 'LAAI', 'Campeão'), c(2018, 'TUSCA', 'Vice-campeão'),
        ],
    },
    'handebol-masculino': {
        instagram: 'handleu_masc',
        patrocinadores: [patrocinadores.buritiTech, patrocinadores.joinT, patrocinadores.beltrame, patrocinadores.arcoponte, patrocinadores.lavateriaFast],
        sobre: 'Somos o HandLeu, o time masculino de handebol das engenharias da Unicamp. O esporte é jogado com as mãos, e as partidas são rápidas, com contato físico e muitos gols.\n\nDisputamos o Novo Desporto Universitário (NDU), campeonato que reúne atléticas de todo o estado de São Paulo. Viemos das divisões de baixo, chegamos à Série A, a primeira, e terminamos no pódio já na estreia. Também jogamos a TUSCA, em São Carlos, um dos maiores eventos esportivos universitários do país, e já fomos campeões.\n\nPara acompanhar os jogos ou falar com a equipe, chame no Instagram e venha conhecer o HandLeu.',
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
        sobre: 'Somos o time feminino de handebol das engenharias da Unicamp. Treinamos e viajamos juntas para os campeonatos, e costumamos chamar o time de família.\n\nEstamos subindo de divisão no Novo Desporto Universitário (NDU), campeonato que reúne atléticas de todo o estado de São Paulo. Também temos vários títulos do Torneio Universitário de Campinas (TUC) e já vencemos a TUSCA, em São Carlos, um dos maiores eventos esportivos universitários do país.\n\nQuem quer entender a nossa rotina encontra no Instagram um vídeo que acompanha um dia de treino. Venha conhecer o handebol feminino da LEU.',
        conquistas: [
            c(2026, 'NDU Série C (2026.2)', 'Campeã'), c(2026, 'NDU Série D (2026.1)', '3º lugar'), c(2026, 'TUC', 'Campeã'), c(2026, 'TUSCA', 'Vice-campeã'),
            c(2025, 'TUC', 'Campeã'), c(2025, 'LHI (Série Prata)', '3º lugar'), c(2024, 'TUC', 'Campeã'), c(2024, 'Olimpíadas da Unicamp', 'Campeã'),
            c(2023, 'JUC', 'Campeã'), c(2023, 'TUSCA', 'Vice-campeã'), c(2022, 'TUC', 'Campeã'), c(2022, 'Olimpíadas da Unicamp', 'Vice-campeã'),
            c(2019, 'TUC', 'Campeã'), c(2019, 'LAAI', 'Campeã'), c(2019, 'Olimpíadas da Unicamp', 'Campeã'), c(2018, 'TUSCA', 'Campeã'),
            c(2018, 'Olimpíadas da Unicamp', 'Vice-campeã'), c(2018, 'LAAI', 'Vice-campeã'), c(2015, 'Olimpíadas da Unicamp', 'Campeã'), c(2015, 'TUSCA', 'Vice-campeã'),
        ],
    },
    'volei-masculino': {
        instagram: 'voleimascleu',
        patrocinadores: [patrocinadores.lavateriaFast],
        sobre: 'Somos o time masculino de vôlei das engenharias da Unicamp. Jogamos na quadra e na areia, e já fomos campeões nas duas.\n\nAo longo do ano, disputamos a TUSCA, em São Carlos, um dos maiores eventos esportivos universitários do país, o Torneio Universitário de Campinas (TUC) e o Campeonato Paulista Universitário (CPU).\n\nSe você gosta de vôlei e quer saber mais sobre a equipe, chame no Instagram e venha conhecer o time.',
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
        sobre: 'Somos o time feminino de vôlei da LEU. A equipe reúne calouras e veteranas de todas as engenharias da Unicamp.\n\nAs alunas do primeiro ano podem estrear nas Calouríadas, competição da Unicamp só para calouros, que já vencemos mais de uma vez. Também disputamos a TUSCA, em São Carlos, uma das maiores competições universitárias do país, e torneios em Campinas. Temos medalhas na quadra e na areia.\n\nCaloura ou veterana, venha conhecer o vôlei feminino da LEU. O contato é pelo Instagram.',
        conquistas: [
            c(2026, 'TUSCA', '3º lugar'), c(2026, 'CUV', 'Vice-campeã'), c(2026, 'TUC', 'Vice-campeã'), c(2025, 'CUV', '3º lugar'),
            c(2024, 'Calouríadas', 'Campeã'), c(2024, 'Olimpíadas da Unicamp (vôlei de areia)', 'Vice-campeã'), c(2023, 'Calouríadas', 'Campeã'), c(2023, 'JUC', 'Vice-campeã'),
            c(2022, 'TUC', 'Vice-campeã'), c(2019, 'Olimpíadas da Unicamp', 'Campeã'), c(2019, 'TUC', 'Campeã'), c(2019, 'LAAI', 'Vice-campeã'),
            c(2018, 'TUSCA', '3º lugar'), c(2018, 'TUSCA (vôlei de areia)', 'Vice-campeã'), c(2018, 'LAAI', 'Vice-campeã'), c(2018, 'LAAI (vôlei de areia)', 'Campeã'),
            c(2012, 'TUSCA', 'Campeã'),
        ],
    },
    'beisebol-e-softbol': {
        instagram: 'bs_unicamp',
        sobre: 'Somos o time de beisebol e softbol da Unicamp. Os dois esportes são parecidos: o softbol usa um campo menor e uma bola maior. Representamos a LEU, liga das engenharias, e a LAU, que reúne as atléticas de toda a universidade.\n\nDisputamos a TUSCA, em São Carlos, um dos maiores eventos esportivos universitários do país, e já vencemos nas duas modalidades. Também organizamos o Tunicamps, um torneio de softbol misto que dura um fim de semana.\n\nComo pouca gente no Brasil cresce praticando esses esportes, não exigimos experiência e emprestamos o material. Chame no Instagram e venha conhecer o time.',
        conquistas: [
            c(2026, 'TUSCA (beisebol)', 'Campeã'), c(2026, 'Tunicamps (Chave Ouro)', '3º lugar'), c(2025, 'TUSCA (beisebol)', 'Campeã'), c(2025, 'TUSCA (softbol)', 'Vice-campeã'),
            c(2024, 'TUSCA (softbol)', 'Campeã'), c(2023, 'TUSCA (beisebol)', 'Campeã'), c(2023, 'TUSCA (softbol)', 'Campeã'), c(2023, 'FUPE (softbol)', 'Campeã'),
            c(2019, 'TUSCA (beisebol)', 'Campeã'), c(2019, 'TUSCA (softbol)', 'Campeã'), c(2019, 'FUPE 2019.1 (softbol)', 'Campeã'), c(2019, 'FUPE 2019.2 (softbol)', '3º lugar'),
            c(2019, 'LAAI (beisebol)', 'Campeã'), c(2019, 'LAAI (softbol)', 'Campeã'), c(2019, 'LPB (beisebol, Chave Ouro)', 'Vice-campeã'), c(2019, 'Torneio Mitsumori (softbol, veteranas)', 'Campeã'),
            c(2018, 'TUSCA (beisebol)', 'Campeã'), c(2018, 'LAAI (beisebol)', 'Vice-campeã'), c(2009, 'Intersoft (softbol)', 'Vice-campeã'),
        ],
        treinos: [{ dias: 'Segundas, quartas e sextas', horario: 'das 12h às 14h', local: 'no campo da FEF ou no gramado do IB' }],
    },
    rugby: {
        instagram: 'unicamprugby',
        sobre: 'Somos o time de rugby da Unicamp, com equipes masculina e feminina. A bola é oval, só pode ser passada com as mãos para o lado ou para trás, e a jogada que mais vale é o try, quando alguém a apoia no chão depois da linha do adversário.\n\nJogamos principalmente o rugby sevens, com sete atletas de cada lado. Disputamos a TUSCA, em São Carlos, um dos maiores eventos esportivos universitários do país, representando a LEU, liga das engenharias. Também já subimos ao pódio da FUPE, a federação paulista do esporte universitário. Em 2026, o time feminino voltou a jogar, em parceria com a PUC-Campinas.\n\nOs treinos são abertos, com homens e mulheres juntos, e não é preciso ter experiência. Chame no Instagram e venha conhecer o time.',
        conquistas: [
            c(2024, 'TUSCA (masculino)', '3º lugar'), c(2023, 'TUSCA (masculino)', '3º lugar'), c(2019, 'LAAI', 'Campeã'), c(2019, 'FUPE (masculino)', 'Vice-campeã'),
            c(2019, 'TUSCA (masculino)', '3º lugar'), c(2018, 'Desafio CAASO', 'Campeã'), c(2018, 'FUPE', '3º lugar'), c(2018, 'Wallys Sevens (feminino)', '3º lugar'),
            c(2017, 'TUSCA (masculino)', 'Campeã'), c(2016, 'TUSCA (masculino)', 'Campeã'), c(2016, 'CUPA (masculino)', 'Campeã'), c(2016, 'Jogos Universitários G6', 'Campeã'),
            c(2016, 'Pira Sevens (Taça Bronze)', 'Campeã'), c(2016, 'CUPA (feminino)', 'Vice-campeã'), c(2015, 'TUSCA (masculino)', '3º lugar'), c(2013, 'TUSCA (masculino)', 'Vice-campeã'),
            c(2010, 'TUSCA (masculino)', 'Campeã'),
        ],
        treinos: [{ dias: 'Terças', horario: 'às 23h', local: 'no gramado atrás do IFCH' }],
    },
    tenis: {
        instagram: 'tenisleu',
        sobre: 'Somos o time de tênis das engenharias da Unicamp. O tênis costuma ser um esporte individual, mas aqui homens e mulheres formam uma só equipe.\n\nDisputamos a TUSCA, em São Carlos, uma das maiores competições universitárias do país, e já subimos ao pódio no masculino e no feminino. Também jogamos o Torneio Universitário de Campinas (TUC).\n\nA entrada no time é por seletivas, divulgadas no Instagram. Acompanhe o perfil e venha conhecer o tênis da LEU.',
        conquistas: [
            c(2026, 'TUSCA (masculino)', '3º lugar'), c(2026, 'TUSCA (feminino)', '3º lugar'), c(2024, 'TUSCA (feminino)', 'Vice-campeã'), c(2024, 'TUC', '3º lugar'),
            c(2019, 'LAAI (feminino)', 'Vice-campeã'), c(2018, 'TUSCA (feminino)', 'Vice-campeã'), c(2018, 'LAAI (masculino)', 'Vice-campeã'), c(2015, 'TUSCA (masculino)', 'Campeã'),
        ],
    },
    'tenis-de-mesa': {
        instagram: 'tenisdemesaleu',
        sobre: 'Somos o time de tênis de mesa das engenharias da Unicamp. Muita gente conhece o esporte pelo pingue-pongue, a sua forma recreativa.\n\nParticipamos de torneios universitários no masculino e no feminino, e já fomos campeões nos dois. Um dos títulos veio da TUSCA, em São Carlos, um dos maiores eventos esportivos universitários do país.\n\nSe você já joga ou tem interesse pelo esporte, chame no Instagram e venha conhecer o time.',
        conquistas: [c(2018, 'LAAI (masculino)', 'Campeã'), c(2018, 'LAAI (feminino)', 'Vice-campeã'), c(2015, 'TUSCA (feminino)', 'Campeã')],
    },
    xadrez: {
        instagram: 'xadrez_leu',
        sobre: 'Somos o time de xadrez das engenharias da Unicamp. Enfrentamos outras universidades no tabuleiro e pela internet.\n\nJá subimos ao pódio da TUSCA, a grande competição universitária de São Carlos, mais de uma vez. O xadrez também faz parte da COPA ENG e da COPA BIXE, as copas internas entre as atléticas de engenharia.\n\nOs alunos podem começar nessas copas, pela própria atlética, e depois jogar pela LEU. Para saber mais, mande uma mensagem no Instagram e venha conhecer o time.',
        conquistas: [c(2023, 'TUSCA', 'Vice-campeã'), c(2021, 'Engenharíadas (online)', 'Campeã'), c(2018, 'TUSCA', 'Vice-campeã'), c(2017, 'TUSCA', '3º lugar')],
    },
    atletismo: {
        instagram: 'atletismoleu',
        sobre: 'Somos o time de atletismo das engenharias da Unicamp. O esporte reúne provas de corrida, salto e arremesso, e atletas de todas elas treinam no mesmo grupo, duas noites por semana.\n\nCompetimos na TUSCA, em São Carlos, um dos maiores eventos esportivos universitários do país, e já subimos ao pódio no masculino e no feminino. Também disputamos o Campeonato Paulista Universitário (CPU).\n\nVenha conhecer o atletismo da LEU. Para falar com a equipe, chame no Instagram.',
        // Only the overall placings of the team: medals of single events, relays included, are not trophies here.
        conquistas: [
            c(2019, 'LAAI', 'Campeã'), c(2018, 'LAAI', 'Campeã'), c(2018, 'Olimpíadas da Unicamp (feminino)', 'Campeã'), c(2018, 'Olimpíadas da Unicamp (masculino)', 'Campeã'),
            c(2018, 'TUSCA (masculino)', 'Vice-campeã'), c(2018, 'TUSCA (feminino)', '3º lugar'), c(2011, 'TUSCA (feminino)', 'Campeã'),
            c(2010, 'TUSCA (feminino)', 'Vice-campeã'), c(2009, 'TUSCA (feminino)', 'Campeã'),
        ],
        treinos: [{ dias: 'Segundas e quartas', horario: 'das 20h20 às 22h', local: '' }],
    },
    natacao: {
        instagram: 'natacao.leu',
        sobre: 'Somos o time de natação das engenharias da Unicamp. Há provas individuais e de revezamento, em que alunos de cursos diferentes nadam pela mesma equipe.\n\nCompetimos contra outras universidades e já subimos ao pódio da TUSCA, em São Carlos, uma das maiores competições universitárias do país. A natação também está na COPA ENG, a competição interna entre as atléticas de engenharia.\n\nÉ possível competir primeiro pela sua atlética e, depois, nadar pela LEU. Chame no Instagram e venha conhecer o time.',
        conquistas: [c(2018, 'Olimpíadas da Unicamp (masculino)', 'Campeã'), c(2018, 'TUSCA (masculino)', '3º lugar'), c(2012, 'TUSCA (masculino)', 'Vice-campeã')],
    },
    judo: {
        instagram: 'judo.leu',
        sobre: 'Somos o time de judô das engenharias da Unicamp. As lutas são individuais, mas o resultado de cada atleta conta para a equipe inteira.\n\nJá conquistamos medalhas na TUSCA, em São Carlos, um dos maiores eventos esportivos universitários do país.\n\nSe você estuda engenharia na Unicamp, venha conhecer o judô da LEU. Os dias e os horários de treino são informados pelo Instagram.',
        conquistas: [c(2018, 'TUSCA (feminino)', '3º lugar'), c(2018, 'LAAI (masculino)', '3º lugar'), c(2014, 'TUSCA', '3º lugar'), c(2014, 'Engenharíadas', 'Vice-campeã')],
    },
    // The file lists Cybears as "Masculino"; on the site it is one mixed team.
    cybears: {
        instagram: 'leu.cybears',
        sobre: 'Somos o Cybears, o time de e-sports das engenharias da Unicamp. E-sports são competições de videogame. O nome junta “cyber” e “bear”, urso em inglês, em referência ao Ursão, o mascote da LEU.\n\nTemos equipes de League of Legends, Valorant, CS2, EA FC e TFT, além das Polares, a equipe feminina. O projeto cresceu na pandemia, quando o esporte universitário passou a acontecer pela internet. Hoje também competimos na TUSCA, em São Carlos, um dos maiores eventos esportivos universitários do país, e já fomos campeões em mais de um jogo.\n\nNovos integrantes entram por seletivas. Para saber mais, chame no Instagram e venha conhecer o Cybears.',
        conquistas: [
            c(2025, 'TUSCA (LoL inclusivo)', 'Campeã'), c(2025, 'TUSCA (LoL misto)', 'Vice-campeã'), c(2023, 'TUSCA (CS2)', 'Campeã'), c(2023, 'TUSCA (Valorant)', 'Campeã'),
            c(2023, 'TUSCA (FIFA)', 'Campeã'), c(2022, 'TUSCA (CS:GO)', 'Vice-campeã'), c(2022, 'TUSCA (FIFA)', 'Vice-campeã'), c(2022, 'TUSCA (LoL feminino)', 'Vice-campeã'),
            c(2021, 'Engenharíadas (CS:GO, online)', 'Campeã'), c(2021, 'Engenharíadas (Valorant, online)', 'Campeã'), c(2021, 'Engenharíadas (LoL, online)', 'Campeã'), c(2021, 'Engenharíadas (FIFA, online)', 'Campeã'),
            c(2020, 'e-TUSCA (Teamfight Tactics)', 'Campeã'), c(2018, 'Olimpíadas da Unicamp (LoL)', '3º lugar'),
        ],
    },
}
