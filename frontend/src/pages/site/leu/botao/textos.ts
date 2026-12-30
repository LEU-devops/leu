import type { Nivel } from './regras'

/** Texts of the Champions Leugue, the button football, and of what leads to it. The name is always written like this. */
export const textosJogo = {
    titulo: 'Champions Leugue',
    jogar: 'Jogar Champions Leugue',
    voltar: 'Voltar',
    regras: 'Puxe um botão para trás, mire e solte. Vence quem fizer dois gols.',
    /** Goes on from `regras` where there is room. */
    goleiro: 'Com a bola na sua área, o goleiro também joga.',
    /** The two places of the match, against the computer and with two people. */
    lados: { computador: ['Sua atlética', 'Adversária'], dois: ['Jogador 1', 'Jogador 2'], online: ['Sua atlética', 'Adversário'] },
    /** What to do next, while the two are chosen. */
    passos: { computador: ['Escolha a sua atlética', 'Escolha a adversária'], dois: ['Jogador 1, escolha a atlética', 'Jogador 2, escolha a atlética'] },
    dificuldade: 'Dificuldade',
    niveis: [['facil', 'Fácil'], ['medio', 'Médio'], ['dificil', 'Difícil']] as readonly (readonly [Nivel, string])[],
    dois: '2 jogadores',
    comecar: 'Começar o jogo',
    falhou: 'O jogo não carregou. Tente de novo.',
    recomecar: 'Recomeçar',
    trocar: 'Trocar atléticas',
    denovo: 'Jogar de novo',
    dica: 'Puxe um botão para trás e solte.',
    teclado: 'No teclado: Tab escolhe o botão, as setas miram e dão força, e Enter solta.',
    quadra: 'Mesa da Champions Leugue',
    /** How the match is being played, on the floor of the court: this one against the computer, or the names of the two others. */
    modo: (nivel: string) => `Modo ${nivel.toLowerCase()}`,
    /** The link of the rematch (desafio.ts): what who opens it reads, and what who won sends. */
    desafio: {
        chamou: (quem: string) => `${quem} te desafiou!`,
        joga: (com: string) => `Você joga com a ${com}, contra o computador`,
        botao: (quem: string) => `Desafiar a ${quem}`,
        texto: (venceu: string, perdeu: string) => `A ${venceu} venceu a ${perdeu} na Champions Leugue, o futebol de botões da LEU. Aceita a revanche?`,
    },
    /** A match on two devices (online.ts). */
    online: {
        botao: 'Online',
        /** The link comes first: only then does whoever makes the match choose their atlética. */
        criar: 'Criar link da partida',
        criando: 'Criando o link',
        falhou: 'Não deu para criar a partida online. Tente de novo.',
        primeiro: 'Primeiro o link, depois a atlética.',
        chame: 'Chame o adversário',
        envie: 'Envie este link para o adversário. Depois, escolha a sua atlética.',
        envieEspera: 'Envie este link para o adversário. A partida começa quando ele entrar, e o link vale por 1 hora.',
        copiou: 'Link copiado. Agora cole na conversa e envie para o adversário.',
        link: 'Link da partida',
        copiar: 'Copiar link',
        copiado: 'Copiado',
        enviar: 'Enviar link',
        texto: 'Bora jogar Champions Leugue, o futebol de botões da LEU? Escolha a sua atlética e entre na partida, ao vivo:',
        aguardar: 'Aguardar o adversário',
        /** The place of the other person while they have not chosen, for who made the match and for who opened the link. */
        adversario: 'Adversário',
        peloLink: 'Entra pelo link',
        vaiEscolher: 'Ainda vai escolher',
        /** Who opens the link. */
        chegou: 'Chegou um desafio!',
        convite: 'Escolha a sua atlética e entre para jogar ao vivo.',
        entrar: 'Entrar na partida',
        entrando: 'Entrando na partida',
        repetida: 'O adversário já escolheu essa atlética. Escolha outra.',
        naoEntrou: 'Não deu para entrar. Tente de novo.',
        /** Chosen, and waiting for the other one. */
        espera: 'Aguardando o adversário',
        escolhendo: 'O adversário ainda está escolhendo a atlética. A partida começa logo em seguida.',
        saiu: (quem: string) => `A ${quem} saiu`,
        saiuDica: 'Você pode terminar a partida contra o computador.',
        demora: (quem: string) => `A ${quem} está demorando.`,
        computador: 'Continuar contra o computador',
        semRede: 'Sem conexão. Tentando de novo.',
        revanche: 'Revanche',
        sair: 'Sair da partida',
        acabou: 'Essa partida online já acabou. Comece outra.',
        cheia: 'Essa partida já tem duas pessoas. Comece outra.',
        naoAbriu: 'A partida online não abriu. Recarregue a página ou comece outra.',
    },
    /** Sending the link of the game (Mandar.tsx), from its page and from the challenge. */
    convite: {
        botao: 'Convidar',
        texto: 'Champions Leugue, o futebol de botões da LEU: escolha a sua atlética e jogue.',
        copiado: 'Copiado',
        colar: 'Convite copiado, com o link. Agora é só colar na conversa.',
        falhou: 'Copie o link:',
    },
}
