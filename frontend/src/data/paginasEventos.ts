// Regra do site: nunca exibir ou armazenar pontuação de competições. Apenas campeãs e colocação.
/**
 * Text of the event pages (/eventos/:slug): about, who takes part, how it works and the modalities. Written from the
 * regulations of each event; `fontes` names them and shows at the end of the page. Update it when a new regulation comes
 * out, without completing anything that is not in the source.
 */
export interface Modalidade {
    nome: string
    /** "Masculino e feminino", "Misto"… ("absoluto" in the regulations is "Sem divisão por naipe"). Left out when the source does not say. */
    naipe?: string
    /** Condition, e.g. "nos anos pares". */
    obs?: string
}

export interface TextoEvento {
    sobre: string
    /** Quick facts under the opening text, up to four. */
    resumo: { rotulo: string; valor: string }[]
    quemParticipa: string
    /** The nine atléticas of the LEU, shown as shields. */
    mostrarAtleticas?: boolean
    comoFunciona: string
    /** JubiLEU: kinds of challenge, in the place of the modalities. */
    provas?: { nome: string; texto: string }[]
    modalidades?: Modalidade[]
    notaModalidades?: string
    fontes: string
}

const MF = 'Masculino e feminino'

export const paginasEventos: Record<string, TextoEvento> = {
    'copa-bixe': {
        sobre: 'A Copa Bixe abre o calendário esportivo da LEU e é só dos calouros. É nela que quem acabou de entrar em uma engenharia da Unicamp joga pela sua atlética.',
        resumo: [
            { rotulo: 'Quando', valor: 'Um fim de semana em abril' },
            { rotulo: 'Quem joga', valor: 'Calouros do ano' },
            { rotulo: 'Organização', valor: 'LEU' },
        ],
        quemParticipa: 'As nove atléticas das engenharias, com os calouros que entraram na Unicamp no ano da competição. Vale qualquer forma de ingresso: vestibular, Enem, Provão Paulista, ProFIS, vestibular indígena, vagas olímpicas ou remanescentes. Intercambistas do primeiro semestre também podem jogar.',
        mostrarAtleticas: true,
        comoFunciona: 'As atléticas se enfrentam em chaves, uma por modalidade e naipe. A colocação em todas as modalidades define a campeã geral. Em paralelo, o Troféu Torcida premia a atlética que mais se destaca na torcida e nas ações sociais.',
        modalidades: [
            { nome: 'Basquete', naipe: MF },
            { nome: 'Futsal', naipe: MF },
            { nome: 'Handebol', naipe: MF },
            { nome: 'Vôlei', naipe: MF },
            { nome: 'Tênis', naipe: MF },
            { nome: 'Tênis de mesa', naipe: MF },
            { nome: 'Natação', naipe: MF, obs: 'nos anos pares' },
            { nome: 'Atletismo', naipe: MF, obs: 'nos anos ímpares' },
            { nome: 'Xadrez', naipe: 'Sem divisão por naipe' },
        ],
        fontes: 'Regulamento da Copa Bixe 2026 e Histórico de Campeãs da LEU',
    },
    'copa-eng': {
        sobre: 'A Copa Engenharia é o principal campeonato entre as atléticas das engenharias da Unicamp. Reúne calouros e veteranos uma vez por ano e já foi sediada em Campinas e em Limeira.',
        resumo: [
            { rotulo: 'Quando', valor: 'Segundo semestre' },
            { rotulo: 'Última edição', valor: '31 de outubro a 2 de novembro de 2026' },
            { rotulo: 'Organização', valor: 'LEU' },
        ],
        quemParticipa: 'As nove atléticas das engenharias, com alunos de graduação, mestrado e doutorado dos seus cursos. No basquete, no futsal, no handebol e no vôlei, cada time pode ter até dois formados por jogo. Atletas trans competem pelo gênero de sua escolha.',
        mostrarAtleticas: true,
        comoFunciona: 'As atléticas se enfrentam em chaves, uma por modalidade e naipe. A colocação em todas as modalidades define a campeã geral. Em paralelo, o Troféu Torcida premia a atlética que mais se destaca na torcida e nas ações sociais, como a arrecadação de alimentos e tampinhas e o apadrinhamento de crianças na Operação Natal.',
        modalidades: [
            { nome: 'Basquete', naipe: MF },
            { nome: 'Futsal', naipe: MF },
            { nome: 'Handebol', naipe: MF },
            { nome: 'Vôlei', naipe: MF },
            { nome: 'Tênis', naipe: MF },
            { nome: 'Tênis de mesa', naipe: MF },
            { nome: 'Atletismo', naipe: MF },
            { nome: 'Natação', naipe: 'Masculino, feminino e provas sem divisão por naipe' },
            { nome: 'Xadrez', naipe: 'Sem divisão por naipe' },
        ],
        fontes: 'Regulamentos da Copa Engenharia 2026 e do Troféu Torcida 2026 e Histórico de Campeãs da LEU',
    },
    jubileu: {
        sobre: 'O JubiLEU, Jogos Universitários Boêmios de Integração da LEU, é a gincana que abre o ano. Durante algumas semanas, calouros e veteranos cumprem provas juntos por sua atlética, até a AAAFesta, a festa de encerramento.',
        resumo: [
            { rotulo: 'Quando', valor: 'Começo do ano letivo' },
            { rotulo: 'Encerramento', valor: 'AAAFesta' },
            { rotulo: 'Organização', valor: 'LEU' },
        ],
        quemParticipa: 'As nove atléticas das engenharias. Podem competir alunos de graduação, mestrado e doutorado, intercambistas, alunos especiais e formados há no máximo dois anos. As atléticas de Limeira têm uma prova própria, no lugar das provas presenciais de Barão Geraldo.',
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
        resumo: [
            { rotulo: 'Quando', valor: 'A cada semestre' },
            { rotulo: 'Organização', valor: 'LEU' },
        ],
        quemParticipa: 'As gestões das atléticas, os times da LEU e a diretoria da liga.',
        comoFunciona: 'É um dia de confraternização, com dinâmicas e desafios entre as equipes.',
        fontes: 'Arquivo da LEU e Instagram @leu.unicamp',
    },
    tusca: {
        sobre: 'A TUSCA, Taça Universitária de São Carlos, é uma das maiores competições universitárias multiesportivas do país. Todos os anos, a LEU leva seus times e sua torcida para representar as engenharias da Unicamp.',
        resumo: [
            { rotulo: 'Quando', valor: 'Uma vez por ano, no segundo semestre' },
            { rotulo: 'Onde', valor: 'São Carlos, SP' },
            { rotulo: 'Organização', valor: 'Atléticas da USP São Carlos (CAASO) e da UFSCar' },
        ],
        quemParticipa: 'O Grupo Central, em que a LEU joga, reúne CAASO, UFSCar e quatro entidades convidadas. Podem competir alunos de graduação e de pós-graduação das instituições participantes. A LEU organiza o pacote de alojamento e transporte da delegação.',
        comoFunciona: 'O resultado em todas as modalidades define a campeã geral. No Grupo Central, as duas últimas colocadas vão para o grupo de acesso no ano seguinte. Além da disputa geral, há desafios de bateria, cheerleading, e-sports, futebol americano, futebol feminino e rugby feminino.',
        modalidades: [
            { nome: 'Atletismo', naipe: MF },
            { nome: 'Basquete', naipe: MF },
            { nome: 'Beisebol', naipe: 'Masculino' },
            { nome: 'Futebol de campo', naipe: 'Masculino' },
            { nome: 'Futsal', naipe: MF },
            { nome: 'Handebol', naipe: MF },
            { nome: 'Jiu-jitsu', naipe: MF },
            { nome: 'Judô', naipe: MF },
            { nome: 'Karatê', naipe: MF },
            { nome: 'Natação', naipe: MF },
            { nome: 'Polo aquático', naipe: 'Misto' },
            { nome: 'Rugby sevens', naipe: 'Masculino' },
            { nome: 'Softbol', naipe: 'Feminino' },
            { nome: 'Taekwondo', naipe: MF },
            { nome: 'Tênis', naipe: MF },
            { nome: 'Tênis de mesa', naipe: MF },
            { nome: 'Vôlei', naipe: MF },
            { nome: 'Vôlei de areia', naipe: MF },
            { nome: 'Xadrez', naipe: 'Sem divisão por naipe' },
        ],
        fontes: 'Regulamento da XLV TUSCA, Grupo Central (2026), arquivo da LEU e Instagram dos times',
    },
    tuc: {
        sobre: 'O TUC, Torneio Universitário de Campinas, reúne atléticas da Unicamp e de outras instituições da região. Em 2026, teve cerca de mil atletas de 14 atléticas.',
        resumo: [
            { rotulo: 'Quando', valor: 'De agosto a dezembro, nos fins de semana' },
            { rotulo: 'Onde', valor: 'Campinas, SP' },
            { rotulo: 'Organização', valor: 'Comissão Técnica do TUC, com a Prefeitura de Campinas' },
        ],
        quemParticipa: 'Atléticas e ligas universitárias. Em 2026, participaram equipes da Unicamp, da PUC-Campinas, da Facamp e da Unimax, de Indaiatuba. A LEU joga com alunos de todas as engenharias em um time só por modalidade.',
        comoFunciona: 'Cada modalidade coletiva tem uma primeira fase, semifinais e final. Em 2026, os jogos decisivos foram no Ginásio Multidisciplinar da Unicamp, e o atletismo e a natação passaram a acontecer no mesmo período dos esportes coletivos.',
        modalidades: [
            { nome: 'Basquete', naipe: MF },
            { nome: 'Futsal', naipe: MF },
            { nome: 'Handebol', naipe: MF },
            { nome: 'Vôlei', naipe: MF },
            { nome: 'Atletismo' },
            { nome: 'Natação' },
        ],
        notaModalidades: 'Modalidades da edição de 2026. A de 2024 também teve tênis, tênis de mesa e xadrez.',
        fontes: 'Portal da Unicamp, Prefeitura de Campinas, arquivo da LEU e Instagram dos times',
    },
    ndu: {
        sobre: 'O NDU, Novo Desporto Universitário, é um campeonato entre atléticas disputado em rodadas ao longo do ano. Por ele, os times da LEU jogam contra atléticas de todo o estado de São Paulo.',
        resumo: [
            { rotulo: 'Quando', valor: 'O ano todo, em dois semestres' },
            { rotulo: 'Temporada 2027', valor: '30 de janeiro a 27 de junho e 3 de agosto a 12 de dezembro' },
            { rotulo: 'Organização', valor: 'NDU' },
        ],
        quemParticipa: 'Associações atléticas, instituições de ensino superior e outras entidades esportivas universitárias. Cada uma inscreve, em geral, uma equipe por modalidade e naipe, com alunos matriculados na graduação ou na pós-graduação.',
        comoFunciona: 'As modalidades com muitos inscritos são divididas em séries. No fim da disputa, as três melhores equipes de uma série sobem para a de cima, e as três últimas caem. Na fase final, cada confronto é em jogo único.',
        modalidades: [
            { nome: 'Basquete', naipe: MF },
            { nome: 'Futsal', naipe: MF },
            { nome: 'Futebol de campo', naipe: MF },
            { nome: 'Handebol', naipe: MF },
            { nome: 'Vôlei', naipe: MF },
            { nome: 'Beisebol', naipe: MF },
            { nome: 'Softbol', naipe: MF },
            { nome: 'Rugby sevens', naipe: MF },
            { nome: 'Rugby XV', naipe: MF },
            { nome: 'Cheerleading', naipe: MF },
        ],
        notaModalidades: 'Estas são as coletivas. Há também modalidades individuais por equipes, como atletismo, natação, judô, tênis, tênis de mesa, xadrez e e-sports.',
        fontes: 'Regulamento geral do NDU 2027, arquivo da LEU e Instagram dos times',
    },
}
