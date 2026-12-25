import { textos } from '../../../content/textos'

const { totalAtleticas, totalCursos } = textos.home.numeros
const fundacao = new Intl.DateTimeFormat('pt-BR', { dateStyle: 'long', timeZone: 'UTC' }).format(new Date(textos.liga.fundacao))

/** What the LEU is and what it does, for who never heard of it. Only facts given by the LEU. */
export const sobre = {
    titulo: 'O que é a LEU',
    definicao: 'A LEU é a Liga das Engenharias da Unicamp, a entidade que organiza o esporte das engenharias da Unicamp.',
    origem: `Foi fundada em ${fundacao}, não tem fins lucrativos e sua diretoria é formada por alunos.`,
    reune: `Reúne ${totalAtleticas} atléticas e ${totalCursos} cursos de engenharia.`,
    paraQue: 'Existe para incentivar o esporte entre os alunos de engenharia, representá-los no esporte universitário, promover competições e aproximar as atléticas.',
    comoAtua: 'Como a LEU atua',
    frentes: {
        times: { nome: 'Times', para: '/times', texto: 'Mantém times que jogam como Engenharia Unicamp em competições como TUSCA, NDU e TUC.', acao: 'Ver os times' },
        campeonatos: { nome: 'Campeonatos', para: '/campeonatos', texto: 'Organiza a Copa Eng, a Copa Bixe e o JubiLEU.', acao: 'Ver os campeonatos' },
        social: { nome: 'Social', para: '/social', texto: 'Promove ações sociais com as atléticas. Os resultados estão na página Social.', acao: 'Ver o balanço social' },
        atleticas: { nome: 'Atléticas', para: '/atleticas', texto: 'Cada uma tem representantes na diretoria da liga e participa das decisões.', acao: 'Ver as atléticas' },
    },
}
