// Regra do site: nunca exibir ou armazenar pontuação de competições. Apenas campeãs e colocação.
/**
 * Text of the event pages (/eventos/:slug): about, who takes part, how it works and the modalities. Written from the
 * regulations of each event; `fontes` names them and shows at the end of the page. Update it when a new regulation comes
 * out, without completing anything that is not in the source.
 */
export interface TextoEvento {
    /** What is between ** ** shows in bold. */
    sobre: string
    /** Who organises it, with the symbol when the site has the file. No dates here: the page does not say when it happens. */
    organizacao: { nome: string; simbolo?: string }
    onde?: string
    /** Left out when the shields of the atléticas say it all. */
    quemParticipa?: string
    /** The nine atléticas of the LEU, shown as shields. */
    mostrarAtleticas?: boolean
    comoFunciona: string
    /** JubiLEU: kinds of challenge, in the place of the modalities. */
    provas?: { nome: string; texto: string }[]
    /** Names as in data/iconesEsportes.ts, which has the symbol of each one. */
    modalidades?: string[]
    notaModalidades?: string
    fontes: string
}

const LEU = { nome: 'LEU - Liga das Engenharias da UNICAMP', simbolo: '/LEU/preto_transparente.webp' }

export const paginasEventos: Record<string, TextoEvento> = {
    'copa-bixe': {
        sobre: 'A Copa Bixe abre o calendário esportivo da LEU e é só dos calouros. É nela que quem acabou de entrar em uma engenharia da Unicamp joga pela sua atlética.',
        organizacao: LEU,
        mostrarAtleticas: true,
        comoFunciona: 'As atléticas se enfrentam em chaves, uma por modalidade e naipe. A colocação em todas as modalidades define a campeã geral. Em paralelo, o Troféu Torcida premia a atlética que mais se destaca na torcida e nas ações sociais.',
        modalidades: ['Basquete', 'Futsal', 'Handebol', 'Vôlei', 'Tênis', 'Tênis de mesa', 'Natação', 'Atletismo', 'Xadrez'],
        notaModalidades: 'A natação entra nos anos pares e o atletismo, nos anos ímpares.',
        fontes: 'Regulamento da Copa Bixe 2026 e Histórico de Campeãs da LEU',
    },
    'copa-eng': {
        sobre: 'Mais conhecida como **COPA ENG**, a Copa Engenharia é o principal campeonato entre as atléticas das engenharias da Unicamp. Reúne calouros e veteranos uma vez por ano e já foi sediada em Campinas e em Limeira.',
        organizacao: LEU,
        mostrarAtleticas: true,
        comoFunciona: 'As atléticas se enfrentam em chaves, uma por modalidade e naipe. A colocação em todas as modalidades define a campeã geral. Em paralelo, o Troféu Torcida premia a atlética que mais se destaca na torcida e nas ações sociais, como a arrecadação de alimentos e tampinhas e o apadrinhamento de crianças na Operação Natal.',
        modalidades: ['Basquete', 'Futsal', 'Handebol', 'Vôlei', 'Tênis', 'Tênis de mesa', 'Atletismo', 'Natação', 'Xadrez'],
        fontes: 'Regulamentos da Copa Engenharia 2026 e do Troféu Torcida 2026 e Histórico de Campeãs da LEU',
    },
    jubileu: {
        sobre: 'O JubiLEU, Jogos Universitários Boêmios de Integração da LEU, é a gincana que abre o ano. Durante algumas semanas, calouros e veteranos cumprem provas juntos por sua atlética, até a AAAFesta, a festa de encerramento.',
        organizacao: LEU,
        mostrarAtleticas: true,
        comoFunciona: 'São seis tipos de prova, e o resultado de todas define a campeã. Em caso de empate, decidem as provas sociais.',
        provas: [
            { nome: 'Presenciais', texto: 'Disputas no campus, como cabo de guerra, batalha naval e torre de copos.' },
            { nome: 'De mídia', texto: 'Vídeos, fotos e desafios criativos feitos pelas atléticas.' },
            { nome: 'Lista de objetos', texto: 'Itens difíceis de achar, entregues em um dia marcado.' },
            { nome: 'Contínuas', texto: 'Duram as semanas do evento, como a caça ao tesouro.' },
            { nome: 'Sociais', texto: 'Doação de sangue e arrecadação de alimentos e lacres.' },
            { nome: 'Da festa', texto: 'As últimas provas, na AAAFesta.' },
        ],
        fontes: 'Regulamento do JubiLEU 2026 e arquivo da LEU',
    },
    roleu: {
        sobre: 'O RoLEU é o encontro de integração da LEU. É o momento de aproximar quem faz o esporte das engenharias acontecer ao longo do ano.',
        organizacao: LEU,
        quemParticipa: 'As gestões das atléticas, os times da LEU e a diretoria da liga.',
        comoFunciona: 'É um dia de confraternização, com dinâmicas e desafios entre as equipes.',
        fontes: 'Arquivo da LEU e Instagram @leu.unicamp',
    },
    tusca: {
        sobre: 'A TUSCA, Taça Universitária de São Carlos, é uma das maiores competições universitárias multiesportivas do país. Todos os anos, a LEU leva seus times e sua torcida para representar as engenharias da Unicamp.',
        organizacao: { nome: 'Atléticas da USP São Carlos (CAASO) e da UFSCar' },
        onde: 'São Carlos, SP',
        quemParticipa: 'O Grupo Central, em que a LEU joga, reúne CAASO, UFSCar e quatro entidades convidadas. Podem competir alunos de graduação e de pós-graduação das instituições participantes. A LEU organiza o pacote de alojamento e transporte da delegação.',
        comoFunciona: 'O resultado em todas as modalidades define a campeã geral. No Grupo Central, as duas últimas colocadas vão para o grupo de acesso no ano seguinte. Além da disputa geral, há desafios de bateria, cheerleading, e-sports, futebol americano, futebol feminino e rugby feminino.',
        modalidades: [
            'Atletismo', 'Basquete', 'Beisebol', 'Futebol de campo', 'Futsal', 'Handebol',
            'Jiu-jitsu', 'Judô', 'Karatê', 'Natação', 'Polo aquático', 'Rugby sevens',
            'Softbol', 'Taekwondo', 'Tênis', 'Tênis de mesa', 'Vôlei', 'Vôlei de areia',
            'Xadrez',
        ],
        fontes: 'Regulamento da XLV TUSCA, Grupo Central (2026), arquivo da LEU e Instagram dos times',
    },
    tuc: {
        sobre: 'O TUC, Torneio Universitário de Campinas, reúne atléticas da Unicamp e de outras instituições da região. Em 2026, teve cerca de mil atletas de 14 atléticas.',
        organizacao: { nome: 'Comissão Técnica do TUC, com a Prefeitura de Campinas' },
        onde: 'Campinas, SP',
        quemParticipa: 'Atléticas e ligas universitárias. Em 2026, participaram equipes da Unicamp, da PUC-Campinas, da Facamp e da Unimax, de Indaiatuba. A LEU joga com alunos de todas as engenharias em um time só por modalidade.',
        comoFunciona: 'Cada modalidade coletiva tem uma primeira fase, semifinais e final. Em 2026, os jogos decisivos foram no Ginásio Multidisciplinar da Unicamp, e o atletismo e a natação passaram a acontecer no mesmo período dos esportes coletivos.',
        modalidades: ['Basquete', 'Futsal', 'Handebol', 'Vôlei', 'Atletismo', 'Natação'],
        notaModalidades: 'Modalidades da edição de 2026. A de 2024 também teve tênis, tênis de mesa e xadrez.',
        fontes: 'Portal da Unicamp, Prefeitura de Campinas, arquivo da LEU e Instagram dos times',
    },
    ndu: {
        sobre: 'O NDU, Novo Desporto Universitário, é um campeonato entre atléticas disputado em rodadas ao longo do ano. Por ele, os times da LEU jogam contra atléticas de todo o estado de São Paulo.',
        organizacao: { nome: 'NDU, Novo Desporto Universitário', simbolo: '/eventos/ndu.webp' },
        quemParticipa: 'Associações atléticas, instituições de ensino superior e outras entidades esportivas universitárias. Cada uma inscreve, em geral, uma equipe por modalidade e naipe, com alunos matriculados na graduação ou na pós-graduação.',
        comoFunciona: 'As modalidades com muitos inscritos são divididas em séries. No fim da disputa, as três melhores equipes de uma série sobem para a de cima, e as três últimas caem. Na fase final, cada confronto é em jogo único.',
        modalidades: [
            'Basquete', 'Futsal', 'Futebol de campo', 'Handebol', 'Vôlei', 'Beisebol',
            'Softbol', 'Rugby sevens', 'Rugby XV', 'Cheerleading',
        ],
        notaModalidades: 'Estas são as coletivas. Há também modalidades individuais por equipes, como atletismo, natação, judô, tênis, tênis de mesa, xadrez e e-sports.',
        fontes: 'Regulamento geral do NDU 2027, arquivo da LEU e Instagram dos times',
    },
}
