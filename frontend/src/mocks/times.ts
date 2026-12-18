import type { Naipe, Time } from '../types/site'

function time(modalidade: string, naipe: Naipe): Time {
    const slug = modalidade
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase()
        .replace(/\s+/g, '-')
    return {
        id: naipe === 'misto' ? slug : `${slug}-${naipe}`,
        modalidade,
        naipe,
        foto: null,
        diretorModalidade: { apelido: '[Apelido]', curso: '[Curso]' },
        tecnico: '[Técnico]',
        treinos: [{ dias: '[Dias]', horario: '[Horário]', local: '[Local]' }],
        competicoes: [{ competicao: '[Competição]', resultado: '[Resultado]', ano: 2026 }],
    }
}

export const timesMock: Time[] = [
    ...['Basquete', 'Futsal', 'Handebol', 'Vôlei', 'Vôlei de Areia'].flatMap((m) => [time(m, 'masculino'), time(m, 'feminino')]),
    ...['Tênis', 'Tênis de Mesa', 'Xadrez', 'FIFA', 'Atletismo', 'Natação'].map((m) => time(m, 'misto')),
    time('Cybears', 'masculino'), time('Mermaids', 'feminino')
]
