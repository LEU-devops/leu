import { capasTimes } from '../data/capasTimes'
import { fotosTimes } from '../data/fotosTimes'
import { perfisTimes } from '../data/times'
import type { Naipe, Time } from '../types/site'

function time(modalidade: string, naipe: Naipe, instagram?: string): Time {
    const slug = modalidade
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase()
        .replace(/\(.*?\)/g, '')
        .trim()
        .replace(/&/g, 'e')
        .replace(/\s+/g, '-')
    const id = naipe === 'misto' ? slug : `${slug}-${naipe}`
    return {
        id,
        modalidade,
        naipe,
        // Profile photo saved in public/times/{id}.webp (400x400); the card hides it if the file is missing.
        foto: { url: `/times/${id}.webp`, alt: '', proporcao: 1 },
        sobre: perfisTimes[id]?.sobre,
        conquistas: perfisTimes[id]?.conquistas ?? [],
        capa: capasTimes[id],
        fotos: fotosTimes[id],
        instagram: perfisTimes[id]?.instagram ?? instagram,
        cheers: perfisTimes[id]?.cheers,
        diretorModalidade: { apelido: '[Apelido]', curso: '[Curso]' },
        tecnico: '[Técnico]',
        treinos: perfisTimes[id]?.treinos ?? [{ dias: '[Dias]', horario: '[Horário]', local: '[Local]' }],
        patrocinadores: perfisTimes[id]?.patrocinadores,
        competicoes: [{ competicao: '[Competição]', resultado: '[Resultado]', ano: 2026 }],
    }
}

export const timesMock: Time[] = [
    time('Basquete', 'masculino', 'basqueteleu'), time('Basquete', 'feminino', 'bascatsleu'),
    time('Futsal', 'masculino', 'futleu'), time('Futsal', 'feminino', 'futfemleu'),
    time('Futebol de Campo', 'masculino', 'futcampo_leu'),
    time('Handebol', 'masculino', 'handleu_masc'), time('Handebol', 'feminino', 'handleu_fem'),
    time('Vôlei', 'masculino', 'voleimascleu'), time('Vôlei', 'feminino', 'voleifemleu'),
    time('Beisebol & Softbol', 'misto', 'bs_unicamp'), time('Rugby', 'misto', 'unicamprugby'),
    time('Tênis', 'misto', 'tenisleu'), time('Tênis de Mesa', 'misto', 'tenisdemesaleu'),
    time('Xadrez', 'misto', 'xadrez_leu'),
    time('Atletismo', 'misto', 'atletismoleu'), time('Natação', 'misto', 'natacao.leu'),
    time('Judô', 'misto', 'judo.leu'),
    time('Cybears (E-Sports)', 'misto', 'leu.cybears'),
]
