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
        sobre: 'Duas noites por semana, alunos de todas as engenharias da Unicamp deixam os cálculos de lado e se encontram em uma quadra de Barão Geraldo. É dali que sai o time que representa a Engenharia Unicamp no basquete masculino.\n\nA equipe vem subindo de divisão no NDU, campeonato que reúne atléticas universitárias de todo o estado de São Paulo. Também joga a TUSCA, em São Carlos, e o TUC, em Campinas. Em um convite para os treinos abertos, eles se descreveram como um time “mais ou menos bom”, mas que se diverte. A sala de troféus aqui embaixo discorda da primeira parte.',
        conquistas: [
            c(2026, 'NDU Série D (2026.2)', '3º lugar (acesso à Série C)'), c(2026, 'CUC (2026.1)', 'Campeão'), c(2025, 'NDU Série E (2025.2)', 'Campeão'), c(2025, 'CUC (2025.1)', 'Vice-campeão'),
            c(2023, 'JUC', 'Campeão'), c(2023, 'Calouríadas', 'Campeão'), c(2022, 'Calouríadas', 'Vice-campeão'), c(2018, 'TUC (2018.2)', 'Campeão'),
        ],
        treinos: [{ dias: 'Segundas e quartas', horario: 'das 20h30 às 22h', local: '' }],
    },
    'basquete-feminino': {
        instagram: 'bascatsleu',
        sobre: 'Bascats é o apelido do basquete feminino da LEU, e o gato aparece por todo canto no perfil do time. Alunas de cursos diferentes de engenharia treinam juntas e enfrentam outras atléticas com a camisa da Unicamp.\n\nO time está sempre atrás de gente nova. O convite no perfil é direto: “Venham treinar com a gente!”. Se você joga, já jogou ou tem vontade de aprender, mande uma mensagem e pergunte pelo próximo treino.',
        conquistas: [c(2019, 'LAAI', 'Vice-campeã'), c(2018, 'LAAI', 'Vice-campeã')],
    },
    'futsal-masculino': {
        instagram: 'futleu',
        patrocinadores: [patrocinadores.dessotti, patrocinadores.norven],
        sobre: 'O futsal masculino da LEU começou na última divisão do NDU, o campeonato que reúne atléticas universitárias de todo o estado de São Paulo. Subiu uma vez, depois outra, e não parou até conquistar a vaga na primeira.\n\nO elenco junta alunos de cursos que são rivais nas copas internas. Na COPA ENG, eles se marcam. No resto do ano, jogam lado a lado pela Engenharia Unicamp, no estado e nos torneios de Campinas e de São Carlos.',
        conquistas: [
            c(2026, 'NDU Série B (2026.2)', '3º lugar (acesso à Série A)'), c(2025, 'NDU Série C (2025.2)', 'Vice-campeão'), c(2025, 'NDU Série D (2025.1)', 'Vice-campeão'), c(2024, 'NDU Série E (2024.2)', 'Vice-campeão'),
            c(2024, 'NDU Série F (2024.1)', 'Campeão'), c(2024, 'Calouríadas', 'Vice-campeão'), c(2023, 'JUC (Série Ouro)', 'Campeão'), c(2023, 'Calouríadas', 'Campeão'),
            c(2023, 'Intercamp', 'Campeão'), c(2019, 'LAAI', 'Campeão'), c(2018, 'LAAI', 'Campeão'), c(2018, 'Olimpíadas da Unicamp', 'Campeão'),
            c(2016, 'TUSCA', '3º lugar'), c(2014, 'Olimpíadas da Unicamp', 'Campeão'), c(2014, 'JUESP-FUPE', 'Vice-campeão'),
        ],
    },
    'futsal-feminino': {
        instagram: 'futfemleu',
        sobre: 'O futsal feminino é um dos times que mais deram títulos à LEU, em competições da própria Unicamp e contra atléticas do estado inteiro. Nem o piso faz diferença: na TUSCA, a grande competição universitária de São Carlos, elas trocaram a quadra pelo gramado, jogaram futebol de campo e voltaram campeãs.\n\nO elenco mistura alunas de várias engenharias. Quando não tem jogo, tem churrasco e prainha do futfem, como dá para ver no Instagram delas.',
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
        sobre: 'Este é o time de campo da LEU, o do gramado grande e de onze para cada lado. Já ganhou mais de uma vez a TUSCA, em São Carlos, uma das maiores competições universitárias do país.\n\nPara jogar, fique de olho nas seletivas, que o time anuncia no Instagram. Para torcer vestido a caráter, o futebol tem loja própria na Cheers, com os produtos da equipe.',
        conquistas: [
            c(2026, 'TUSCA', 'Campeão'), c(2025, 'Copa FEF', 'Campeão'), c(2024, 'Copa Barão', 'Campeão'), c(2022, 'TUSCA', 'Campeão'),
            c(2022, 'TUF', 'Vice-campeão'), c(2019, 'LAAI', 'Campeão'), c(2018, 'LAAI', 'Campeão'), c(2018, 'TUSCA', 'Vice-campeão'),
        ],
    },
    'handebol-masculino': {
        instagram: 'handleu_masc',
        patrocinadores: [patrocinadores.buritiTech, patrocinadores.joinT, patrocinadores.beltrame, patrocinadores.arcoponte, patrocinadores.lavateriaFast],
        sobre: 'O HandLeu é o handebol masculino da Engenharia Unicamp. O time saiu das divisões de baixo do NDU, campeonato com atléticas de todo o estado de São Paulo, e subiu direto até a primeira, a Série A. Na estreia entre os melhores, já terminou no pódio.\n\nSe você nunca viu uma partida, espere um jogo rápido, de muito contato e com gol a toda hora. A TUSCA, em São Carlos, é uma boa ocasião para começar a acompanhar: o HandLeu já foi campeão lá.',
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
        sobre: 'As jogadoras do handebol feminino da LEU chamam o time de família. Treinam juntas, viajam juntas para os campeonatos e, na festa junina da FEAGRI, dividem a barraca para vender o arroz doce da equipe.\n\nEm quadra, colecionam títulos do TUC, torneio disputado em Campinas, já ganharam a TUSCA, em São Carlos, e vêm subindo de divisão no NDU, o campeonato estadual entre atléticas. Se bater a curiosidade, elas publicaram no Instagram um vídeo que acompanha um dia de treino.',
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
        sobre: 'O vôlei masculino da LEU joga na quadra e na areia, e já foi campeão nas duas. Ao longo do ano, a equipe disputa a TUSCA, em São Carlos, o TUC, em Campinas, e o campeonato paulista universitário.\n\nO clima do time cabe em uma legenda do Instagram deles. Para mostrar um rali de 50 segundos, com direito a cabeceio, escreveram: “Se não for com emoção não é Vôlei LEU”.',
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
        sobre: 'No vôlei feminino da LEU, dá para estrear logo no primeiro ano de faculdade. O time disputa as Calouríadas, competição da Unicamp só para calouros, e já ganhou mais de uma vez.\n\nDepois, calouras e veteranas de todas as engenharias jogam juntas a TUSCA, em São Carlos, e os torneios de Campinas. A sala de troféus guarda medalhas da quadra e também da areia.',
        conquistas: [
            c(2026, 'TUSCA', '3º lugar'), c(2026, 'CUV', 'Vice-campeã'), c(2026, 'TUC', 'Vice-campeã'), c(2025, 'CUV', '3º lugar'),
            c(2024, 'Calouríadas', 'Campeã'), c(2024, 'Olimpíadas da Unicamp (vôlei de areia)', 'Vice-campeã'), c(2023, 'Calouríadas', 'Campeã'), c(2023, 'JUC', 'Vice-campeã'),
            c(2022, 'TUC', 'Vice-campeã'), c(2019, 'Olimpíadas da Unicamp', 'Campeã'), c(2019, 'TUC', 'Campeã'), c(2019, 'LAAI', 'Vice-campeã'),
            c(2018, 'TUSCA', '3º lugar'), c(2018, 'TUSCA (vôlei de areia)', 'Vice-campeã'), c(2018, 'LAAI', 'Vice-campeã'), c(2018, 'LAAI (vôlei de areia)', 'Campeã'),
        ],
    },
    'beisebol-e-softbol': {
        instagram: 'bs_unicamp',
        sobre: 'Beisebol e softbol dividem o mesmo time na Unicamp. Ele joga pela LEU e também pela LAU, a liga que reúne as atléticas da universidade inteira. O softbol é parente próximo do beisebol, com campo menor e bola maior.\n\nPouca gente no Brasil cresceu com um taco na mão, então ninguém cobra experiência: dá para começar do zero, e o time empresta o material. Os treinos são na hora do almoço, dentro do campus.\n\nO grupo ainda organiza o Tunicamps, um torneio de softbol misto que ocupa um fim de semana inteiro e termina o sábado em confraternização.',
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
        sobre: 'Tênis costuma ser um esporte solitário. Na LEU, homens e mulheres formam uma equipe só, e cada um entra em quadra pela Engenharia Unicamp.\n\nO time já subiu ao pódio da TUSCA, em São Carlos, no masculino e no feminino. As vagas são abertas em seletivas, divulgadas no Instagram.',
        conquistas: [
            c(2026, 'TUSCA (masculino)', '3º lugar'), c(2026, 'TUSCA (feminino)', '3º lugar'), c(2024, 'TUSCA (feminino)', 'Vice-campeã'), c(2024, 'TUC', '3º lugar'),
            c(2019, 'LAAI (feminino)', 'Vice-campeã'), c(2018, 'TUSCA (feminino)', 'Vice-campeã'), c(2018, 'LAAI (masculino)', 'Vice-campeã'), c(2015, 'TUSCA (masculino)', 'Campeã'),
        ],
    },
    'tenis-de-mesa': {
        instagram: 'tenisdemesaleu',
        sobre: 'Muita gente conhece o tênis de mesa pelo pingue-pongue do intervalo. Na LEU, ele vale troféu: a equipe joga torneios universitários pela Engenharia Unicamp e já foi campeã no masculino e no feminino.\n\nSe você joga há anos ou só desconfia que leva jeito, mande uma mensagem e pergunte dos treinos.',
        conquistas: [c(2018, 'LAAI (masculino)', 'Campeã'), c(2018, 'LAAI (feminino)', 'Vice-campeã'), c(2015, 'TUSCA (feminino)', 'Campeã')],
    },
    xadrez: {
        instagram: 'xadrez_leu',
        sobre: 'O xadrez também traz troféu para a LEU. A equipe da Engenharia Unicamp enfrenta outras universidades no tabuleiro e pela internet, e já foi vice-campeã da TUSCA, em São Carlos, mais de uma vez.\n\nÉ também um dos esportes da COPA ENG e da COPA BIXE, então dá para começar pela sua atlética e depois jogar pela liga.',
        conquistas: [c(2023, 'TUSCA', 'Vice-campeã'), c(2021, 'Engenharíadas (online)', 'Campeã'), c(2018, 'TUSCA', 'Vice-campeã')],
    },
    atletismo: {
        instagram: 'atletismoleu',
        sobre: 'No atletismo da LEU, corredores, saltadores e arremessadores treinam no mesmo grupo, à noite, duas vezes por semana. O time compete na TUSCA, em São Carlos, e no campeonato paulista universitário.\n\nEles falam da rotina sem enfeitar: tem treino ardido, terra preta na meia e picada de mosquito. Também tem medalha, e uma legenda deles explica a ordem das coisas: “A gente festa mas também ganha medalha, ok?”.',
        // Only the overall placings of the team: medals of single events, relays included, are not trophies here.
        conquistas: [
            c(2019, 'LAAI', 'Campeã'), c(2018, 'LAAI', 'Campeã'), c(2018, 'Olimpíadas da Unicamp (feminino)', 'Campeã'), c(2018, 'Olimpíadas da Unicamp (masculino)', 'Campeã'),
            c(2018, 'TUSCA (masculino)', 'Vice-campeã'), c(2018, 'TUSCA (feminino)', '3º lugar'),
        ],
        treinos: [{ dias: 'Segundas e quartas', horario: 'das 20h20 às 22h', local: '' }],
    },
    natacao: {
        instagram: 'natacao.leu',
        sobre: 'Na natação da LEU, cada um nada a sua prova, e os revezamentos põem na mesma raia gente de cursos diferentes.\n\nA modalidade também faz parte da COPA ENG. Dá para cair na água primeiro pela sua atlética e, depois, nadar pela Engenharia Unicamp contra outras universidades.',
        conquistas: [c(2018, 'Olimpíadas da Unicamp (masculino)', 'Campeã'), c(2018, 'TUSCA (masculino)', '3º lugar')],
    },
    judo: {
        instagram: 'judo.leu',
        sobre: 'O judô da LEU convida alunos de engenharia para treinar na Unicamp e lutar pela equipe. No tatame é um contra um, mas o resultado vale para a equipe inteira.\n\nA modalidade já trouxe medalhas da TUSCA, em São Carlos. Para saber os dias e os horários de treino, fale com o time no Instagram.',
        conquistas: [c(2018, 'TUSCA (feminino)', '3º lugar'), c(2018, 'LAAI (masculino)', '3º lugar'), c(2014, 'TUSCA', '3º lugar'), c(2014, 'Engenharíadas', 'Vice-campeã')],
    },
    // The file lists Cybears as "Masculino"; on the site it is one mixed team.
    cybears: {
        instagram: 'leu.cybears',
        sobre: 'O Cybears é o time de e-sports da LEU, ou seja, de videogame jogado em campeonato. O nome junta “cyber” e “bear”, urso em inglês, por causa do Ursão, o mascote da liga. Tem equipe de League of Legends, Valorant, CS2, EA FC e TFT.\n\nA equipe feminina se chama Polares e tem perfil próprio no Instagram. O projeto ganhou força na pandemia, quando o esporte universitário foi parar na internet, e hoje compete também na TUSCA. Para entrar, acompanhe as seletivas.',
        conquistas: [
            c(2025, 'TUSCA (LoL inclusivo)', 'Campeã'), c(2025, 'TUSCA (LoL misto)', 'Vice-campeã'), c(2023, 'TUSCA (CS2)', 'Campeã'), c(2023, 'TUSCA (Valorant)', 'Campeã'),
            c(2023, 'TUSCA (FIFA)', 'Campeã'), c(2022, 'TUSCA (CS:GO)', 'Vice-campeã'), c(2022, 'TUSCA (FIFA)', 'Vice-campeã'), c(2022, 'TUSCA (LoL feminino)', 'Vice-campeã'),
            c(2021, 'Engenharíadas (CS:GO, online)', 'Campeã'), c(2021, 'Engenharíadas (Valorant, online)', 'Campeã'), c(2021, 'Engenharíadas (LoL, online)', 'Campeã'), c(2021, 'Engenharíadas (FIFA, online)', 'Campeã'),
            c(2018, 'Olimpíadas da Unicamp (LoL)', '3º lugar'),
        ],
    },
}
