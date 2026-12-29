import type { FotoGaleria } from '../types/site'

const foto = (id: string, arquivo: string, alt: string, foco?: string): FotoGaleria => ({ url: `/times/fotos/${id}/${arquivo}.webp`, alt, foco })

const bm = 'basquete-masculino'
const fsf = 'futsal-feminino'
const fsm = 'futsal-masculino'
const fc = 'futebol-de-campo-masculino'
const hm = 'handebol-masculino'
const hf = 'handebol-feminino'
const vf = 'volei-feminino'
const vm = 'volei-masculino'
const at = 'atletismo'
const te = 'tenis'
const tm = 'tenis-de-mesa'
const na = 'natacao'
const bs = 'beisebol-e-softbol'
const cy = 'cybears'
const ru = 'rugby'

/**
 * Screens of the carousel in the team page (photos in public/times/fotos/<team id>/), in display order. A screen has one
 * landscape photo or two portrait ones, side by side: a portrait photo never goes alone. `foco` (object-position) picks
 * what stays when a photo has to lose a little of its edges. The team together comes first,
 * single athletes last. A team not listed here has no "Fotos" section.
 */
export const fotosTimes: Record<string, FotoGaleria[][]> = {
    [bm]: [
        [foto(bm, '01-taca-cuc-2026', 'Time reunido erguendo a taça de campeão do Campeonato Universitário de Campinas 2026')],
        [foto(bm, '12-quatro-atletas-media-day', 'Quatro atletas lado a lado em quadra, com o camisa 23 segurando a bola')],
        [
            foto(bm, '02-arremesso', 'Atleta da Engenharia Unicamp arremessa por cima da marcação de dois adversários', '50% 97%'),
            foto(bm, '05-camisa-1', 'Atleta de costas com a camisa 1 da Engenharia Unicamp', '50% 45%'),
        ],
        [foto(bm, '09-time-media-day-2026', 'Oito atletas abraçados em quadra, com os uniformes preto e branco')],
        [
            foto(bm, '04-comemoracao', 'Atletas riem e batem palmas em volta do camisa 7', '15% 50%'),
            foto(bm, '07-medalhas-ndu-2025', 'Selfie do time com as medalhas e o troféu do NDU'),
        ],
        [foto(bm, '11-roda', 'Time reunido em roda na quadra, visto de fora do círculo')],
        [
            foto(bm, '13-camisa-12', 'Atleta com o uniforme branco número 12 em quadra, com a bola na mão', '50% 70%'),
            foto(bm, '14-camisa-6', 'Atleta com o uniforme preto número 6 estende a bola em direção à câmera', '50% 30%'),
        ],
        [foto(bm, '10-pose-media-day-2025', 'Time encena espanto enquanto um atleta ergue a bola com uma mão', '50% 0%')],
        [foto(bm, '06-campeao-cuc-2026', 'Time posa em quadra com as medalhas e a taça de campeão')],
    ],
    [fsf]: [
        [foto(fsf, '06-time-com-sono', 'Time finge dormir com uma atleta deitada no colo das outras')],
        [foto(fsf, '01-sete-atletas', 'Sete atletas de braços cruzados, a do meio com a bola na mão')],
        [foto(fsf, '05-roda', 'Atletas abraçadas em roda, vistas de perto')],
        [foto(fsf, '02-abraco-antes-do-jogo', 'Três atletas abraçadas antes do jogo')],
        [foto(fsf, '03-chute', 'Atleta prepara o chute no meio da quadra')],
        [foto(fsf, '04-disputa', 'Atleta da Engenharia Unicamp corre entre duas adversárias')],
    ],
    [fsm]: [
        [foto(fsm, '01-time-com-comissao', 'Nove integrantes do time posam em duas fileiras')],
        [foto(fsm, '06-seis-atletas', 'Seis atletas abraçados, em duas fileiras')],
        [foto(fsm, '05-cinco-atletas', 'Cinco atletas de braços cruzados, com o uniforme vermelho')],
        [foto(fsm, '02-trio', 'Três atletas abraçados, com o uniforme vermelho')],
    ],
    [fc]: [
        [foto(fc, '05-time-com-ursao', 'Time em duas fileiras, com o Ursão deitado na frente')],
        [foto(fc, '02-trio', 'Três atletas de braços cruzados, com os uniformes branco e vermelho')],
        [foto(fc, '01-nao-falo-nao-vejo-nao-ouco', 'Três atletas imitam os macacos que não falam, não veem e não ouvem')],
        [
            foto(fc, '03-camisa-77', 'Atleta com o uniforme branco número 77, de braços cruzados', '50% 15%'),
            foto(fc, '04-camisa-32', 'Atleta com o uniforme branco número 32 comemora com as mãos no rosto', '50% 15%'),
        ],
    ],
    [hm]: [
        [foto(hm, '01-time-rindo', 'Time posa em duas fileiras, com o goleiro de amarelo')],
        [foto(hm, '02-fila', 'Atletas em fila, um com a mão na barriga do outro')],
        [foto(hm, '03-comissao', 'Dois integrantes do time abraçados')],
    ],
    [hf]: [
        [foto(hf, '06-pose-coracao', 'Time com as mãos no rosto, enquanto duas pessoas fazem um coração com os braços ao fundo')],
        [foto(hf, '07-onze-atletas', 'Atletas juntas em volta de quem segura a bola')],
        [foto(hf, '03-seis-atletas', 'Seis atletas sorriem, três em pé e três agachadas')],
        [foto(hf, '02-tres-atletas', 'Três atletas abraçadas fazem careta')],
        [
            foto(hf, '04-bola-no-peito', 'Atleta segura a bola na altura do peito', '50% 15%'),
            foto(hf, '05-grito', 'Atleta grita com a bola nas mãos', '50% 15%'),
        ],
    ],
    [vf]: [
        [foto(vf, '01-time-em-quadra', 'Time em duas fileiras, com uniformes preto e branco')],
        [foto(vf, '04-pose', 'Time em pose de foto, com duas atletas deitadas na frente')],
        [
            foto(vf, '02-torre', 'Quatro atletas fazem uma torre, uma sobre a outra', '50% 20%'),
            foto(vf, '03-camisa-3', 'Atleta com a camisa 3 e a bola na cintura', '50% 10%'),
        ],
    ],
    [vm]: [
        [foto(vm, '01-ursao-no-colo', 'Time carrega o Ursão, o mascote da LEU, no colo')],
        [foto(vm, '04-time-em-fila', 'Time em fila, com dois atletas deitados atrás da bola na frente', '50% 60%')],
        [
            foto(vm, '02-camisa-com-bola', 'Atleta segura a bola com as duas mãos', '50% 10%'),
            foto(vm, '03-ursao-nos-ombros', 'Atleta com a camisa 20 leva o Ursão nos ombros', '50% 0%'),
        ],
    ],
    [at]: [
        [foto(at, '05-time-na-quadra', 'Time em pé na quadra, com duas atletas sentadas na frente')],
        [foto(at, '06-time-feminino', 'As cinco atletas do time feminino, com o Ursão deitado na frente')],
        [foto(at, '01-no-colo', 'Atletas riem com um deles deitado no colo dos outros')],
        [
            foto(at, '02-largada', 'Atleta em posição de largada, de frente', '50% 20%'),
            foto(at, '03-ursao-bolt', 'Ursão imita a pose de comemoração do raio', '50% 20%'),
        ],
        [foto(at, '04-largada-de-lado', 'Atleta em posição de largada, de lado')],
    ],
    [te]: [
        [foto(te, '01-raquetes', 'Cinco atletas com as raquetes à frente')],
        [
            foto(te, '02-dupla', 'Duas atletas de costas uma para a outra, com as raquetes', '50% 15%'),
            foto(te, '03-atleta', 'Atleta com a raquete apoiada no ombro', '50% 15%'),
        ],
        [foto(te, '04-raquete-na-frente', 'Atleta segura a raquete com as duas mãos')],
    ],
    [tm]: [
        [foto(tm, '04-dupla', 'Dois atletas lado a lado, um de costas com a raquete azul')],
        [
            foto(tm, '01-raquete', 'Atleta segura a raquete azul', '50% 15%'),
            foto(tm, '02-sorriso', 'Atleta sorri de braços cruzados', '50% 15%'),
        ],
        [foto(tm, '03-costas-com-costas', 'Atleta sorri com a raquete azul na mão')],
    ],
    [na]: [
        [foto(na, '01-trio', 'Três nadadores de braços cruzados, com óculos e touca')],
        [
            foto(na, '02-touca-amarela', 'Nadador de touca amarela ri com as mãos na cintura', '50% 15%'),
            foto(na, '03-oculos', 'Nadador de óculos e braços cruzados', '50% 15%'),
        ],
    ],
    [bs]: [
        [foto(bs, '01-ursao-rebate', 'Time em volta do Ursão, atrás dos troféus')],
        [
            foto(bs, '02-rebatida', 'Atleta em posição de rebatida', '50% 40%'),
            foto(bs, '03-dupla-medalhas', 'Dois atletas com luva e taco atrás dos troféus', '50% 40%'),
        ],
    ],
    [ru]: [
        [foto(ru, '01-time-tusca-2026', 'Equipes masculina e feminina abraçadas em duas fileiras no campo', '50% 60%')],
        [foto(ru, '02-medalhas-tusca-2024', 'Dez atletas em duas fileiras, com as medalhas da TUSCA no pescoço')],
        [foto(ru, '03-corrida', 'Atleta corre com a bola enquanto um adversário mergulha para derrubá-lo')],
        [
            foto(ru, '04-time-feminino-2026', 'Sete atletas do time feminino, quatro em pé e três ajoelhadas', '50% 60%'),
            foto(ru, '05-bola-debaixo-do-braco', 'Atleta corre com a bola debaixo do braço', '50% 20%'),
        ],
        [foto(ru, '06-disputa', 'Atleta com a bola é segurado pela cintura, com dois companheiros ao lado')],
        [foto(ru, '07-passe', 'Atleta solta a bola cercado por três adversários de amarelo')],
    ],
    [cy]: [
        [foto(cy, '01-bandeira', 'Dois atletas seguram a bandeira do Cybears')],
        [
            foto(cy, '02-dupla', 'Dois atletas de costas um para o outro, de braços cruzados', '50% 15%'),
            foto(cy, '03-dupla-agachada', 'Dois atletas, um em pé e um agachado', '50% 30%'),
        ],
    ],
}
