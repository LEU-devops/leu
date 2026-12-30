import type { Nivel } from './regras'

/** Texts of the button football and of what leads to it. */
export const textosJogo = {
    titulo: 'Futebol de botões',
    jogar: 'Jogar futebol de botões',
    voltar: 'Voltar',
    regras: 'Puxe um botão para trás, mire e solte. É um lance para cada atlética, e vence quem fizer dois gols.',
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
}
