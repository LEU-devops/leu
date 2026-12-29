/** Texts and options of the ready message to a team, in its page (/times/:id). */

interface Opcao {
    id: string
    /** In the second list. */
    rotulo: string
    /** End of the sentence "Vi a página do time de … no site da LEU e …". */
    pedido: string
}

interface Motivo {
    id: string
    /** In the first list. */
    rotulo: string
    /** The first option is the general one and comes already chosen. */
    comecaNaPrimeira?: boolean
    /** With only one, there is nothing to choose and the second list does not show. */
    opcoes: readonly [Opcao, ...Opcao[]]
}

export const motivos: readonly Motivo[] = [
    {
        id: 'interesse',
        rotulo: 'Me interessei pelo time',
        comecaNaPrimeira: true,
        opcoes: [
            { id: 'conhecer', rotulo: 'Conhecer mais o time', pedido: 'me interessei pelo time. Gostaria de conhecer mais sobre vocês.' },
            { id: 'treino', rotulo: 'Participar de um treino', pedido: 'me interessei pelo time. Gostaria de saber como faço para participar de um treino.' },
            { id: 'ja-jogo', rotulo: 'Já jogo e quero entrar', pedido: 'me interessei pelo time. Já jogo e gostaria de saber como faço para entrar.' },
            { id: 'nunca-joguei', rotulo: 'Nunca joguei e quero começar', pedido: 'me interessei pelo time. Nunca joguei e gostaria de saber como posso começar.' },
        ],
    },
    {
        id: 'duvida',
        rotulo: 'Tenho uma dúvida',
        comecaNaPrimeira: true,
        opcoes: [
            { id: 'geral', rotulo: 'Dúvidas em geral', pedido: 'gostaria de tirar algumas dúvidas sobre o time.' },
            { id: 'treinos', rotulo: 'Dias e locais dos treinos', pedido: 'gostaria de tirar algumas dúvidas sobre os dias e os locais dos treinos.' },
            { id: 'quem-pode', rotulo: 'Quem pode participar', pedido: 'gostaria de tirar algumas dúvidas sobre quem pode participar.' },
            { id: 'jogos', rotulo: 'Jogos e campeonatos', pedido: 'gostaria de tirar algumas dúvidas sobre os jogos e campeonatos.' },
            { id: 'produtos', rotulo: 'Uniformes e produtos', pedido: 'gostaria de tirar algumas dúvidas sobre os uniformes e produtos.' },
        ],
    },
    {
        id: 'jogar-contra',
        rotulo: 'Quero jogar contra o time',
        opcoes: [
            { id: 'amistoso', rotulo: 'Marcar um amistoso', pedido: 'gostaria de marcar um amistoso com vocês.' },
            { id: 'torneio', rotulo: 'Convidar para um torneio', pedido: 'gostaria de convidar vocês para um torneio.' },
        ],
    },
    {
        id: 'apoiar',
        rotulo: 'Quero apoiar o time',
        opcoes: [
            { id: 'patrocinio', rotulo: 'Patrocínio', pedido: 'gostaria de conversar sobre um patrocínio para o time.' },
            { id: 'parceria', rotulo: 'Parceria ou desconto', pedido: 'gostaria de apresentar uma proposta de parceria para o time.' },
        ],
    },
    {
        id: 'divulgacao',
        rotulo: 'Fotos e divulgação',
        opcoes: [
            { id: 'pedir-foto', rotulo: 'Pedir ou usar uma foto', pedido: 'gostaria de pedir uma foto do time.' },
            { id: 'retirar-foto', rotulo: 'Retirar uma foto', pedido: 'gostaria de pedir a retirada de uma foto.' },
            { id: 'entrevista', rotulo: 'Entrevista ou matéria', pedido: 'gostaria de fazer uma entrevista com o time.' },
        ],
    },
    {
        id: 'outro',
        rotulo: 'Outro assunto',
        opcoes: [{ id: 'outro', rotulo: 'Outro assunto', pedido: 'gostaria de falar com vocês.' }],
    },
]

/** What was picked in the two lists. Empty: not yet. */
export interface Escolha {
    motivo: string
    opcao: string
}

export const motivoDe = (id: string) => motivos.find((m) => m.id === id)

/** What is picked together with a reason: the general option or the only one there is. */
export function escolhaDoMotivo(id: string): Escolha {
    const motivo = motivoDe(id)
    return { motivo: id, opcao: motivo && (motivo.comecaNaPrimeira || motivo.opcoes.length === 1) ? motivo.opcoes[0].id : '' }
}

const opcaoDe = ({ motivo, opcao }: Escolha) => motivoDe(motivo)?.opcoes.find((o) => o.id === opcao)

/** "Tenho uma dúvida: Quem pode participar", for the subject of the contact form. Undefined when the ids are not from the lists. */
export function assuntoDaEscolha(escolha: Escolha): string | undefined {
    const motivo = motivoDe(escolha.motivo)
    const opcao = opcaoDe(escolha)
    if (!motivo) return undefined
    return opcao && motivo.opcoes.length > 1 ? `${motivo.rotulo}: ${opcao.rotulo}` : motivo.rotulo
}

interface TimeDaMensagem {
    id: string
    /** As in its page: "Basquete Masculino". */
    nome: string
}

/** "o time de Rugby"; the Cybears have a name of their own. */
const oTime = ({ id, nome }: TimeDaMensagem) => (id === 'cybears' ? 'o Cybears' : `o time de ${nome}`)

/** The ready message, or an empty text while the choices are not finished. */
export function montarMensagem(time: TimeDaMensagem, escolha: Escolha): string {
    const opcao = opcaoDe(escolha)
    return opcao ? `Olá! Tudo bem?\n\nVi a página d${oTime(time)} no site da LEU e ${opcao.pedido}` : ''
}

export const textosMensagem = {
    botao: 'Mandar mensagem',
    titulo: (time: TimeDaMensagem) => `Mensagem para ${oTime(time)}`,
    motivo: 'Sobre o que é?',
    opcao: 'Qual opção combina mais?',
    vazio: 'Escolha uma opção',
    mensagem: 'Mensagem',
    vazia: 'Escreva a mensagem antes de copiar.',
    trocar: {
        pergunta: 'Você mudou o texto. Se trocar a opção, o que você escreveu some.',
        sim: 'Trocar o texto',
        nao: 'Manter o meu',
    },
    copiarEAbrir: 'Copiar e abrir o Instagram',
    depois: 'No Instagram, cole a mensagem e envie.',
    copiada: 'Mensagem copiada',
    copiarDeNovo: 'Copiar de novo',
    falhou: 'Não deu para copiar. O texto está selecionado: copie e cole no Instagram.',
    perfil: (instagram: string) => `Abrir o perfil @${instagram}`,
    semInstagram: 'Não usa Instagram?',
    peloSite: 'Escreva pelo site',
}
