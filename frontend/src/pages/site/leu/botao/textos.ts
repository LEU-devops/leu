import type { Nivel } from './regras'

/** Texts of the button football and of what leads to it. */
export const textosJogo = {
    titulo: 'Futebol de botões',
    jogar: 'Jogar futebol de botões',
    voltar: 'Voltar',
    regras: 'Puxe um botão para trás, mire e solte. É um lance para cada atlética, e vence quem fizer dois gols. Com a bola na sua área, o goleiro também joga.',
    /** The two places of the match, against the computer and with two people. */
    lados: { computador: ['Sua atlética', 'Adversária'], dois: ['Jogador 1', 'Jogador 2'] },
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
    quadra: 'Mesa de futebol de botões',
    /** The link of the rematch (desafio.ts): what who opens it reads, and what who won sends. */
    desafio: {
        chamou: (quem: string) => `${quem} te desafiou!`,
        joga: (com: string) => `Você joga com a ${com}`,
        botao: (quem: string) => `Desafiar a ${quem}`,
        texto: (venceu: string, perdeu: string) => `A ${venceu} venceu a ${perdeu} no futebol de botões da LEU. Aceita a revanche?`,
    },
    /** Sending the link of the game (Mandar.tsx), from its page and from the challenge. */
    convite: {
        botao: 'Convidar',
        texto: 'Futebol de botões da LEU: escolha a sua atlética e jogue.',
        copiado: 'Copiado',
        colar: 'Convite copiado, com o link. Agora é só colar na conversa.',
        falhou: 'Copie o link:',
    },
}
