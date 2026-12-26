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
        sobre: 'Somos o time feminino de basquete das engenharias da Unicamp, mais conhecido como Bascats. O gato do apelido aparece por todo canto no nosso perfil do Instagram.\n\nO time junta alunas de cursos diferentes, que treinam juntas e enfrentam outras atléticas com a camisa da Unicamp. Já subimos ao pódio, como mostra a sala de troféus aqui embaixo.\n\nEstamos sempre atrás de gente nova. Se você joga, já jogou ou tem vontade de aprender, mande uma mensagem no Instagram e venha conhecer as Bascats.',
        conquistas: [c(2019, 'LAAI', 'Vice-campeã'), c(2018, 'LAAI', 'Vice-campeã')],
    },
    'futsal-masculino': {
        instagram: 'futleu',
        patrocinadores: [patrocinadores.dessotti, patrocinadores.norven],
        sobre: 'Somos o time masculino de futsal das engenharias da Unicamp. Nosso elenco junta alunos de cursos que são rivais na COPA ENG, a competição interna da liga. No resto do ano, todos jogam do mesmo lado.\n\nComeçamos na última divisão do Novo Desporto Universitário (NDU), campeonato que reúne atléticas de todo o estado de São Paulo. Subimos uma vez, depois outra, e não paramos até conquistar a vaga na primeira. Também jogamos torneios em Campinas e em São Carlos.\n\nVenha conhecer o futsal masculino da LEU. Para falar com a gente, é só chamar no Instagram.',
        conquistas: [
            c(2026, 'NDU Série B (2026.2)', '3º lugar (acesso à Série A)'), c(2025, 'NDU Série C (2025.2)', 'Vice-campeão'), c(2025, 'NDU Série D (2025.1)', 'Vice-campeão'), c(2024, 'NDU Série E (2024.2)', 'Vice-campeão'),
            c(2024, 'NDU Série F (2024.1)', 'Campeão'), c(2024, 'Calouríadas', 'Vice-campeão'), c(2023, 'JUC (Série Ouro)', 'Campeão'), c(2023, 'Calouríadas', 'Campeão'),
            c(2023, 'Intercamp', 'Campeão'), c(2019, 'LAAI', 'Campeão'), c(2018, 'LAAI', 'Campeão'), c(2018, 'Olimpíadas da Unicamp', 'Campeão'),
            c(2016, 'TUSCA', '3º lugar'), c(2014, 'Olimpíadas da Unicamp', 'Campeão'), c(2014, 'JUESP-FUPE', 'Vice-campeão'),
        ],
    },
    'futsal-feminino': {
        instagram: 'futfemleu',
        sobre: 'Somos o time feminino de futsal das engenharias da Unicamp, com alunas de vários cursos no elenco. Quando não tem jogo, tem churrasco e prainha do futfem.\n\nEstamos entre os times que mais deram títulos à LEU. Jogamos competições da própria Unicamp e o Novo Desporto Universitário (NDU), contra atléticas do estado inteiro. Na TUSCA, a grande competição universitária de São Carlos, já trocamos a quadra pelo gramado, jogamos futebol de campo e voltamos campeãs.\n\nNosso Instagram mostra um pouco dessa convivência. Dê uma olhada, chame a gente por lá e venha conhecer o futfem.',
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
        sobre: 'Somos o time de futebol de campo das engenharias da Unicamp. Nosso jogo é no gramado grande, com onze para cada lado.\n\nJá ganhamos mais de uma vez a TUSCA, em São Carlos, uma das maiores competições universitárias do país. As outras conquistas estão na sala de troféus aqui embaixo.\n\nPara jogar, fique de olho nas seletivas, que anunciamos no Instagram. Para torcer, temos uma loja própria na Cheers, com os produtos do time. Venha conhecer o futebol da LEU.',
        conquistas: [
            c(2026, 'TUSCA', 'Campeão'), c(2025, 'Copa FEF', 'Campeão'), c(2024, 'Copa Barão', 'Campeão'), c(2022, 'TUSCA', 'Campeão'),
            c(2022, 'TUF', 'Vice-campeão'), c(2019, 'LAAI', 'Campeão'), c(2018, 'LAAI', 'Campeão'), c(2018, 'TUSCA', 'Vice-campeão'),
        ],
    },
    'handebol-masculino': {
        instagram: 'handleu_masc',
        patrocinadores: [patrocinadores.buritiTech, patrocinadores.joinT, patrocinadores.beltrame, patrocinadores.arcoponte, patrocinadores.lavateriaFast],
        sobre: 'Somos o HandLeu, o time masculino de handebol das engenharias da Unicamp. Se você nunca viu uma partida, espere um jogo rápido, de muito contato e com gol a toda hora.\n\nSaímos das divisões de baixo do Novo Desporto Universitário (NDU), campeonato com atléticas de todo o estado de São Paulo, e subimos direto até a primeira, a Série A. Na estreia entre os melhores, já terminamos no pódio. Também jogamos a TUSCA, em São Carlos, e já fomos campeões lá.\n\nA TUSCA é uma boa ocasião para começar a acompanhar o time. Se quiser falar com a gente antes disso, chame no Instagram e venha conhecer o HandLeu.',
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
        sobre: 'Somos o time feminino de handebol das engenharias da Unicamp, e entre nós ele é chamado de família. Treinamos juntas, viajamos juntas para os campeonatos e, na festa junina da FEAGRI, dividimos a barraca para vender o arroz doce da equipe.\n\nEm quadra, estamos subindo de divisão no Novo Desporto Universitário (NDU), o campeonato estadual entre atléticas. Também colecionamos títulos do Torneio Universitário de Campinas (TUC) e já ganhamos a TUSCA, em São Carlos, um dos maiores eventos esportivos universitários do país.\n\nSe bater a curiosidade, publicamos no Instagram um vídeo que acompanha um dia de treino. Assista e venha conhecer a nossa família.',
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
        sobre: 'Somos o time masculino de vôlei das engenharias da Unicamp. Jogamos na quadra e na areia, e já fomos campeões nas duas.\n\nAo longo do ano, disputamos a TUSCA, em São Carlos, um dos maiores eventos esportivos universitários do país, o Torneio Universitário de Campinas (TUC) e o Campeonato Paulista Universitário (CPU).\n\nO clima do time cabe em uma legenda que escrevemos para um rali de 50 segundos, com direito a cabeceio: “Se não for com emoção não é Vôlei LEU”. Venha conhecer o time ou chame no Instagram.',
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
        sobre: 'Somos o time feminino de vôlei da LEU. Aqui, calouras e veteranas de todas as engenharias da Unicamp jogam juntas, e dá para estrear logo no primeiro ano de faculdade.\n\nEssa estreia é nas Calouríadas, competição da Unicamp só para calouros, que já ganhamos mais de uma vez. Com o grupo completo, disputamos a TUSCA, em São Carlos, e torneios em Campinas. Nossa sala de troféus guarda medalhas da quadra e também da areia.\n\nCaloura ou veterana, venha conhecer o vôlei feminino da LEU. É só mandar uma mensagem no Instagram.',
        conquistas: [
            c(2026, 'TUSCA', '3º lugar'), c(2026, 'CUV', 'Vice-campeã'), c(2026, 'TUC', 'Vice-campeã'), c(2025, 'CUV', '3º lugar'),
            c(2024, 'Calouríadas', 'Campeã'), c(2024, 'Olimpíadas da Unicamp (vôlei de areia)', 'Vice-campeã'), c(2023, 'Calouríadas', 'Campeã'), c(2023, 'JUC', 'Vice-campeã'),
            c(2022, 'TUC', 'Vice-campeã'), c(2019, 'Olimpíadas da Unicamp', 'Campeã'), c(2019, 'TUC', 'Campeã'), c(2019, 'LAAI', 'Vice-campeã'),
            c(2018, 'TUSCA', '3º lugar'), c(2018, 'TUSCA (vôlei de areia)', 'Vice-campeã'), c(2018, 'LAAI', 'Vice-campeã'), c(2018, 'LAAI (vôlei de areia)', 'Campeã'),
        ],
    },
    'beisebol-e-softbol': {
        instagram: 'bs_unicamp',
        sobre: 'Somos o time de beisebol e softbol da Unicamp. Jogamos pela LEU e também pela LAU, a liga que reúne as atléticas da universidade inteira. Os dois esportes são parentes próximos: o softbol tem campo menor e bola maior.\n\nJá ganhamos a TUSCA, em São Carlos, um dos maiores eventos esportivos universitários do país, tanto no beisebol quanto no softbol. Também organizamos o Tunicamps, um torneio de softbol misto que ocupa um fim de semana inteiro e termina o sábado em confraternização.\n\nPouca gente no Brasil cresceu com um taco na mão, então aqui ninguém cobra experiência, e o material a gente empresta. Chame no Instagram e venha conhecer o time.',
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
        sobre: 'Somos o time de tênis das engenharias da Unicamp. O esporte costuma ser solitário, mas aqui homens e mulheres formam uma equipe só.\n\nJogamos a TUSCA, em São Carlos, uma das maiores competições universitárias do país, e já subimos ao pódio no masculino e no feminino. Também disputamos o Torneio Universitário de Campinas (TUC).\n\nAs vagas são abertas em seletivas, que divulgamos no Instagram. Acompanhe por lá e venha conhecer o tênis da LEU.',
        conquistas: [
            c(2026, 'TUSCA (masculino)', '3º lugar'), c(2026, 'TUSCA (feminino)', '3º lugar'), c(2024, 'TUSCA (feminino)', 'Vice-campeã'), c(2024, 'TUC', '3º lugar'),
            c(2019, 'LAAI (feminino)', 'Vice-campeã'), c(2018, 'TUSCA (feminino)', 'Vice-campeã'), c(2018, 'LAAI (masculino)', 'Vice-campeã'), c(2015, 'TUSCA (masculino)', 'Campeã'),
        ],
    },
    'tenis-de-mesa': {
        instagram: 'tenisdemesaleu',
        sobre: 'Somos o time de tênis de mesa das engenharias da Unicamp. Muita gente conhece o esporte pelo pingue-pongue do intervalo, e aqui ele vale troféu.\n\nJogamos torneios universitários no masculino e no feminino, e já fomos campeões nos dois. Um desses títulos veio da TUSCA, em São Carlos, um dos maiores eventos esportivos universitários do país.\n\nSe você joga há anos ou só desconfia que leva jeito, chame no Instagram e venha conhecer o time.',
        conquistas: [c(2018, 'LAAI (masculino)', 'Campeã'), c(2018, 'LAAI (feminino)', 'Vice-campeã'), c(2015, 'TUSCA (feminino)', 'Campeã')],
    },
    xadrez: {
        instagram: 'xadrez_leu',
        sobre: 'Somos o time de xadrez das engenharias da Unicamp. Enfrentamos outras universidades no tabuleiro e também pela internet.\n\nJá subimos ao pódio da TUSCA, a grande competição universitária de São Carlos, mais de uma vez. O xadrez também faz parte da COPA ENG e da COPA BIXE, as copas internas entre as atléticas da engenharia.\n\nQuem começa nessas copas, pela própria atlética, pode depois jogar com a gente. Venha conhecer o xadrez da LEU ou mande uma mensagem no Instagram.',
        conquistas: [c(2023, 'TUSCA', 'Vice-campeã'), c(2021, 'Engenharíadas (online)', 'Campeã'), c(2018, 'TUSCA', 'Vice-campeã')],
    },
    atletismo: {
        instagram: 'atletismoleu',
        sobre: 'Somos o time de atletismo das engenharias da Unicamp. Corredores, saltadores e arremessadores treinam no mesmo grupo, à noite, duas vezes por semana.\n\nCompetimos na TUSCA, em São Carlos, um dos maiores eventos esportivos universitários do país, e já subimos ao pódio no masculino e no feminino. Também disputamos o Campeonato Paulista Universitário (CPU).\n\nNossa rotina tem treino ardido, terra preta na meia e picada de mosquito. Também tem medalha, como avisamos em uma legenda: “A gente festa mas também ganha medalha, ok?”. Venha conhecer o atletismo da LEU.',
        // Only the overall placings of the team: medals of single events, relays included, are not trophies here.
        conquistas: [
            c(2019, 'LAAI', 'Campeã'), c(2018, 'LAAI', 'Campeã'), c(2018, 'Olimpíadas da Unicamp (feminino)', 'Campeã'), c(2018, 'Olimpíadas da Unicamp (masculino)', 'Campeã'),
            c(2018, 'TUSCA (masculino)', 'Vice-campeã'), c(2018, 'TUSCA (feminino)', '3º lugar'),
        ],
        treinos: [{ dias: 'Segundas e quartas', horario: 'das 20h20 às 22h', local: '' }],
    },
    natacao: {
        instagram: 'natacao.leu',
        sobre: 'Somos o time de natação das engenharias da Unicamp. Cada um nada a sua prova, e os revezamentos põem na mesma raia gente de cursos diferentes.\n\nNadamos contra outras universidades e já subimos ao pódio da TUSCA, em São Carlos, uma das maiores competições universitárias do país. A natação também está na COPA ENG, a competição interna entre as atléticas da engenharia.\n\nDá para cair na água primeiro pela sua atlética e, depois, nadar com a gente. Chame no Instagram e venha conhecer o time.',
        conquistas: [c(2018, 'Olimpíadas da Unicamp (masculino)', 'Campeã'), c(2018, 'TUSCA (masculino)', '3º lugar')],
    },
    judo: {
        instagram: 'judo.leu',
        sobre: 'Somos o time de judô das engenharias da Unicamp. No tatame é um contra um, mas o resultado vale para a equipe inteira.\n\nJá trouxemos medalhas da TUSCA, em São Carlos, um dos maiores eventos esportivos universitários do país.\n\nSe você estuda engenharia na Unicamp, venha conhecer o judô da LEU. Os dias e os horários de treino a gente passa pelo Instagram.',
        conquistas: [c(2018, 'TUSCA (feminino)', '3º lugar'), c(2018, 'LAAI (masculino)', '3º lugar'), c(2014, 'TUSCA', '3º lugar'), c(2014, 'Engenharíadas', 'Vice-campeã')],
    },
    // The file lists Cybears as "Masculino"; on the site it is one mixed team.
    cybears: {
        instagram: 'leu.cybears',
        sobre: 'Somos o Cybears, o time de e-sports das engenharias da Unicamp, ou seja, de videogame jogado em campeonato. O nome junta “cyber” e “bear”, urso em inglês, por causa do Ursão, o mascote da LEU.\n\nTemos equipes de League of Legends, Valorant, CS2, EA FC e TFT, além das Polares, a nossa equipe feminina. O projeto ganhou força na pandemia, quando o esporte universitário foi parar na internet. Hoje também competimos na TUSCA, em São Carlos, e já ganhamos em mais de um jogo.\n\nPara entrar, acompanhe as seletivas. Se quiser saber mais, chame no Instagram e venha conhecer o Cybears.',
        conquistas: [
            c(2025, 'TUSCA (LoL inclusivo)', 'Campeã'), c(2025, 'TUSCA (LoL misto)', 'Vice-campeã'), c(2023, 'TUSCA (CS2)', 'Campeã'), c(2023, 'TUSCA (Valorant)', 'Campeã'),
            c(2023, 'TUSCA (FIFA)', 'Campeã'), c(2022, 'TUSCA (CS:GO)', 'Vice-campeã'), c(2022, 'TUSCA (FIFA)', 'Vice-campeã'), c(2022, 'TUSCA (LoL feminino)', 'Vice-campeã'),
            c(2021, 'Engenharíadas (CS:GO, online)', 'Campeã'), c(2021, 'Engenharíadas (Valorant, online)', 'Campeã'), c(2021, 'Engenharíadas (LoL, online)', 'Campeã'), c(2021, 'Engenharíadas (FIFA, online)', 'Campeã'),
            c(2018, 'Olimpíadas da Unicamp (LoL)', '3º lugar'),
        ],
    },
}
