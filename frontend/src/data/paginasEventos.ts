// Regra do site: nunca exibir ou armazenar pontuação de competições. Apenas campeãs e colocação.
/**
 * Text of the event pages (/campeonatos/:slug): about, who takes part, how it works and the modalities. Written from the
 * regulations of each event, named in the comment at the end of each one (the site does not show them). Update it when a new
 * regulation comes out, without completing anything that is not in the source.
 */
export interface TextoEvento {
    /** What is between ** ** shows in bold; a blank line splits the paragraphs. */
    sobre: string
    /** LEU events: their text on /campeonatos. The other competitions show there the first paragraph of `sobre`. */
    previa?: string
    /**
     * Who organises it, with the symbol when the site has the file. More than one organiser: `atleticas`, shown only by their
     * symbols, with the names for screen readers. No dates here: the page does not say when it happens.
     */
    /** The LEU events show its own symbol (PaginaDaLeu), with no file here. */
    organizacao: { nome?: string; simbolo?: string; atleticas?: { nome: string; simbolo: string }[] }
    onde?: string
    /** Left out in the LEU events, where the shields of the atléticas say it all. */
    quemParticipa?: string
    /** LEU events: ids of the atléticas that do not take part. Their shields stay out of "Quem participa", and their pages do not mention the event. */
    naoParticipam?: string[]
    comoFunciona: string
    /** Copas: what the Troféu Torcida awards, beside its champions. */
    trofeuTorcida?: string
    /** JubiLEU: kinds of challenge, in the place of the modalities. */
    provas?: { nome: string; texto: string }[]
    /** Names as in data/iconesEsportes.ts, which has the symbol of each one. */
    modalidades?: string[]
    notaModalidades?: string
}

const LEU = { nome: 'LEU - Liga das Engenharias da UNICAMP' }

export const paginasEventos: Record<string, TextoEvento> = {
    'copa-bixe': {
        previa: 'A COPA BIXE abre o calendário esportivo da LEU e é só dos calouros. É nela que quem acabou de entrar em uma engenharia da Unicamp joga pela sua atlética.',
        sobre: 'Bixe é como a Unicamp chama quem acabou de entrar, e a COPA BIXE é o campeonato só dos calouros. Pouco depois do início das aulas, eles já jogam pela atlética do próprio curso.\n\nPara muitos, é a primeira vez com o uniforme da faculdade e uma chance de conhecer gente de fora da sala de aula. Os veteranos ficam na torcida. E os times da LEU ficam de olho, porque dali podem sair os próximos jogadores da Engenharia Unicamp.',
        organizacao: LEU,
        comoFunciona: 'As nove atléticas se enfrentam em chaves, uma para cada esporte, no masculino e no feminino. Cada colocação conta para a classificação geral, e a atlética com o melhor conjunto de resultados leva a taça.',
        trofeuTorcida: 'O Troféu Torcida é a disputa de quem está fora da quadra. Ganha a atlética que mais se destaca na torcida e nas ações sociais, como a arrecadação de alimentos, roupas e itens de higiene.',
        modalidades: ['Basquete', 'Futsal', 'Handebol', 'Vôlei', 'Tênis', 'Tênis de mesa', 'Natação', 'Atletismo', 'Xadrez'],
        notaModalidades: 'A natação entra nos anos pares e o atletismo, nos anos ímpares.',
        // Sources: Regulamento da COPA BIXE 2026 e Histórico de Campeãs da LEU.
    },
    'copa-eng': {
        previa: 'A COPA ENG, de nome oficial **COPA ENGENHARIA**, é o principal campeonato entre as atléticas das engenharias da Unicamp. Reúne calouros e veteranos uma vez por ano e já foi sediada em Campinas e em Limeira.',
        sobre: 'Durante a COPA ENG, de nome oficial **COPA ENGENHARIA**, as nove atléticas das engenharias da Unicamp deixam de ser parceiras e viram adversárias. Cada uma joga só com os próprios alunos, calouros e veteranos, para decidir qual engenharia fica com o título.\n\nPara quem acompanha a LEU no resto do ano, a cena é curiosa: colegas de time passam a Copa marcando uns aos outros. São dias seguidos de partidas, do futsal ao xadrez, com as arquibancadas divididas pelas cores de cada atlética.\n\nA Copa já foi disputada em Campinas e em Limeira, as duas cidades onde a Unicamp tem cursos de engenharia.',
        organizacao: LEU,
        comoFunciona: 'Cada esporte tem sua própria chave, no masculino e no feminino, e termina com uma campeã. As colocações de todos eles contam para a classificação geral. Por isso, um time forte sozinho não garante a taça: a atlética precisa ir bem em muitos esportes, inclusive nos individuais.',
        trofeuTorcida: 'Quem está fora da quadra também tem o que disputar. O Troféu Torcida vai para a atlética que mais se destaca na arquibancada e nas ações sociais, como arrecadar alimentos, juntar tampinhas para reciclagem e apadrinhar crianças na Operação Natal.',
        modalidades: ['Basquete', 'Futsal', 'Handebol', 'Vôlei', 'Tênis', 'Tênis de mesa', 'Atletismo', 'Natação', 'Xadrez'],
        // Sources: Regulamentos da COPA ENG 2026 e do Troféu Torcida 2026 e Histórico de Campeãs da LEU.
    },
    jubileu: {
        previa: 'O JUBILEU, Jogos Universitários Boêmios de Integração da LEU, é a gincana que abre o ano. Durante algumas semanas, calouros e veteranos cumprem provas juntos por sua atlética, até a AAAFesta, a festa de encerramento.',
        sobre: 'O JUBILEU é a gincana que recebe os calouros de engenharia da Unicamp. Durante algumas semanas, eles se juntam aos veteranos da sua atlética para cumprir provas que vão do cabo de guerra à doação de sangue.\n\nO nome é a sigla de Jogos Universitários Boêmios de Integração da LEU, e a parte boêmia é levada a sério. Tem caça ao tesouro, vídeo para gravar e lista de objetos difíceis de achar. Já teve até diretor de atlética fantasiado de Dora, a Aventureira. Tudo termina na AAAFesta, com as últimas provas e a entrega do troféu.',
        organizacao: LEU,
        comoFunciona: 'São seis tipos de prova, e todas contam para o resultado. Quem não gosta de esporte encontra seu lugar aqui: dá para ajudar a atlética gravando um vídeo, doando sangue ou correndo atrás de um objeto da lista. Se houver empate, vence quem foi melhor nas provas sociais.',
        provas: [
            { nome: 'Presenciais', texto: 'Disputas no campus, como cabo de guerra, batalha naval e torre de copos.' },
            { nome: 'De mídia', texto: 'Vídeos, fotos e desafios criativos feitos pelas atléticas.' },
            { nome: 'Lista de objetos', texto: 'Itens difíceis de achar, entregues em um dia marcado.' },
            { nome: 'Contínuas', texto: 'Duram as semanas do evento, como a caça ao tesouro.' },
            { nome: 'Sociais', texto: 'Doação de sangue e arrecadação de alimentos e lacres.' },
            { nome: 'Da festa', texto: 'As últimas provas, na AAAFesta.' },
        ],
        naoParticipam: ['AAAKI', 'AAAETA'],
        // Sources: Regulamento do JUBILEU 2026 e arquivo da LEU. Who does not take part: told by the LEU, 27/12/2026.
    },
    tusca: {
        sobre: 'A TUSCA, Taça Universitária de São Carlos, é uma das maiores competições universitárias do país. Todo ano, delegações de várias universidades viajam para a cidade e passam dias entre jogos, torcida e festa.\n\nA LEU vai com seus times para representar a Engenharia Unicamp, e leva junto quem quer só torcer. Para atletas e torcida, a liga organiza um pacote com transporte e alojamento.',
        organizacao: {
            atleticas: [
                { nome: 'CAASO, atlética da USP São Carlos', simbolo: '/eventos/organizadores/caaso.webp' },
                { nome: 'Atlética UFSCar', simbolo: '/eventos/organizadores/ufscar.webp' },
            ],
        },
        onde: 'São Carlos, SP',
        quemParticipa: 'A LEU joga no Grupo Central, ao lado do CAASO, que representa a USP São Carlos, da UFSCar e de outras entidades convidadas. Podem competir alunos de graduação e de pós-graduação das instituições participantes.',
        comoFunciona: 'São muitos esportes ao mesmo tempo, do basquete ao rugby, e o resultado de todos define a campeã geral. No Grupo Central há uma pressão a mais: as duas últimas colocadas caem para o grupo de acesso no ano seguinte. Além da disputa geral, há desafios de bateria, cheerleading, e-sports, futebol americano, futebol feminino e rugby feminino.',
        modalidades: [
            'Atletismo', 'Basquete', 'Beisebol', 'Futebol de campo', 'Futsal', 'Handebol',
            'Jiu-jitsu', 'Judô', 'Karatê', 'Natação', 'Polo aquático', 'Rugby sevens',
            'Softbol', 'Taekwondo', 'Tênis', 'Tênis de mesa', 'Vôlei', 'Vôlei de areia',
            'Xadrez',
        ],
        // Sources: Regulamento da XLV TUSCA, Grupo Central (2026), arquivo da LEU e Instagram dos times.
    },
    tuc: {
        sobre: 'O TUC, Torneio Universitário de Campinas, é o campeonato que a LEU joga em casa. Atléticas da Unicamp e de outras faculdades da região se enfrentam na própria cidade, e a torcida não precisa pegar estrada para assistir.\n\nPara os times da Engenharia Unicamp, é a chance de jogar perto dos amigos e contra vizinhos de campus, de outros cursos da universidade.',
        organizacao: { nome: 'Comissão Técnica do TUC, com a Prefeitura de Campinas' },
        onde: 'Campinas, SP',
        quemParticipa: 'Atléticas e ligas universitárias de Campinas e região, como as da Unicamp, da PUC-Campinas e da Facamp. A LEU inscreve um time por modalidade, formado por alunos de todas as engenharias.',
        comoFunciona: 'Nos esportes coletivos, os times passam por uma primeira fase antes das semifinais e da final. O torneio também tem provas de atletismo e de natação.',
        modalidades: ['Basquete', 'Futsal', 'Handebol', 'Vôlei', 'Atletismo', 'Natação'],
        notaModalidades: 'Modalidades da edição mais recente. Tênis, tênis de mesa e xadrez já fizeram parte do torneio.',
        // Sources: Portal da Unicamp, Prefeitura de Campinas, arquivo da LEU e Instagram dos times.
    },
    ndu: {
        sobre: 'O NDU, Novo Desporto Universitário, é um campeonato de temporada: os jogos se espalham pelo ano, em rodadas, e reúnem atléticas de todo o estado de São Paulo.\n\nFunciona com divisões, como no futebol profissional. Os times sobem e descem de série conforme os resultados. O futsal masculino da LEU fez o caminho inteiro, da última série até a vaga na primeira, e o handebol masculino já joga a Série A.',
        organizacao: { nome: 'NDU, Novo Desporto Universitário', simbolo: '/eventos/ndu.webp' },
        quemParticipa: 'Atléticas, faculdades e outras entidades do esporte universitário. Em geral, cada uma inscreve uma equipe por modalidade no masculino e outra no feminino, só com alunos matriculados na graduação ou na pós-graduação.',
        comoFunciona: 'Os esportes com muitos inscritos são divididos em séries. No fim da disputa, as três melhores equipes sobem para a série de cima e as três últimas caem. Na fase final, cada confronto é decidido em um jogo só.',
        modalidades: [
            'Basquete', 'Futsal', 'Futebol de campo', 'Handebol', 'Vôlei', 'Beisebol',
            'Softbol', 'Rugby sevens', 'Rugby XV', 'Cheerleading',
        ],
        notaModalidades: 'Estas são as coletivas. Há também modalidades individuais por equipes, como atletismo, natação, judô, tênis, tênis de mesa, xadrez e e-sports.',
        // Sources: Regulamento geral do NDU 2027, arquivo da LEU e Instagram dos times.
    },
}
