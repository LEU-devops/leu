import { textos } from '../../../content/textos'

const { totalAtleticas, totalCursos } = textos.home.numeros

/** What the LEU is and what it does, for who never heard of it. Only facts given by the LEU. */
export const sobre = {
    titulo: 'O que é a LEU',
    definicao: 'A LEU é a Liga das Engenharias da Unicamp, a entidade estudantil que une os alunos de engenharia por meio do esporte.',
    paragrafos: [
        'Boa parte da vida universitária acontece fora da sala de aula. Nos treinos, nos jogos e na torcida, os alunos fazem amigos de outros cursos, aprendem a trabalhar em equipe e criam laços com a universidade. Nas engenharias da Unicamp, a LEU organiza essa parte desde 2005.',
        'A liga tem duas funções principais. A primeira é integrar: ela reúne nove atléticas, as associações de alunos que cuidam do esporte em seus cursos, e promove as disputas entre elas, como a COPA ENG, a COPA BIXE e o JUBILEU. A segunda é representar: contra outras universidades, alunos de cursos diferentes formam um time só, a Engenharia Unicamp, em competições como a TUSCA, o TUC e o NDU.',
        'Os times são abertos a estudantes de todas as engenharias, de Campinas e de Limeira. Também há lugar para quem prefere torcer, organizar eventos ou participar das campanhas de doação. A LEU e as atléticas também vendem produtos e ingressos, pelo site da Cheers.',
    ],
    /** Phones: the same, in fewer words. The photo of the team goes before the last one. */
    paragrafosCelular: [
        'Boa parte da vida universitária acontece fora da sala de aula, nos treinos, nos jogos e na torcida. Nas engenharias da Unicamp, a LEU organiza essa parte desde 2005.',
        'A liga reúne nove atléticas, as associações de alunos que cuidam do esporte em seus cursos, e promove as disputas entre elas. Contra outras universidades, alunos de cursos diferentes formam um time só, a Engenharia Unicamp.',
        'Os times são abertos a estudantes de todas as engenharias, de Campinas e de Limeira. Também há lugar para quem prefere torcer, organizar eventos ou doar. A LEU e as atléticas também vendem produtos e ingressos, pelo site da Cheers.',
    ],
    foto: { url: '/fotos/um-time-so-1200.webp', alt: 'Time de basquete da Engenharia Unicamp reunido, com as mãos de todos na mesma bola' },
    reune: `Reúne ${totalAtleticas} atléticas e ${totalCursos} cursos de engenharia.`,
    comoAtua: 'Como a LEU atua',
    /** Phones, under the court, before the first tap. */
    convite: 'Toque em uma atlética ou escolha uma área.',
    frentes: {
        times: { nome: 'Times', para: '/times', acao: 'Ver os times', texto: 'Equipes de quadra, campo, piscina, tabuleiro e videogame, com alunos de todas as engenharias.' },
        campeonatos: { nome: 'Campeonatos', para: '/campeonatos', acao: 'Ver os campeonatos', texto: 'A COPA ENG, a COPA BIXE e o JUBILEU, em que as atléticas disputam entre si.' },
        social: { nome: 'Social', para: '/social', acao: 'Ver o social', texto: 'Doação de sangue, arrecadação de alimentos e roupas e apadrinhamento de crianças no Natal.' },
        atleticas: { nome: 'Atléticas', para: '/atleticas', acao: 'Ver as atléticas', texto: 'Nove associações de alunos, cada uma com seus cursos. Todas têm cadeira na diretoria da liga.' },
    },
}
