import type { ReactNode } from 'react'

export type Ponto = readonly [x: number, y: number]

/**
 * One sport of the Ursão, on a 100 x 100 board. `longe` and `perto` are the limbs behind and in front of the body, from the
 * shoulder or the hip to the hand or the foot.
 */
export interface Figura {
    cabeca: { em: Ponto; giro?: number }
    tronco: readonly [Ponto, Ponto]
    bracos?: { longe?: readonly Ponto[]; perto?: readonly Ponto[] }
    pernas?: { longe?: readonly Ponto[]; perto?: readonly Ponto[] }
    /** In the hand that is in front. */
    leva?: ReactNode
    bola?: { em: Ponto; raio: number }
    /** Behind the bear and in front of it: floor, net, goal posts. */
    cenario?: ReactNode
    frente?: ReactNode
}

const linha = (d: string, largura = 4) => <path d={d} fill="none" stroke="currentColor" strokeWidth={largura} strokeLinecap="round" strokeLinejoin="round" />
const corte = (d: string, largura = 3) => <path d={d} fill="none" stroke="var(--corte)" strokeWidth={largura} strokeLinecap="round" strokeLinejoin="round" />
const chao = linha('M4 97H96', 3.5)

const taco = <><path d="M62 38L89 7" stroke="currentColor" strokeWidth="8" strokeLinecap="round" /><path d="M50 52L64 36" stroke="currentColor" strokeWidth="4.5" strokeLinecap="round" /></>
const raquete = (
    <>
        <path d="M62 43L71 32" stroke="currentColor" strokeWidth="5" strokeLinecap="round" />
        <g transform="rotate(38 80 19)" stroke="currentColor" fill="none">
            <ellipse cx="80" cy="19" rx="11.5" ry="14.5" strokeWidth="4" />
            <path d="M76 6V32M80 5V33M84 6V32M69 14H91M69 19H91M69 24H91" strokeWidth="1.1" />
        </g>
    </>
)
const faixa = <>{corte('M24 58H50', 5)}{corte('M27 60L22 72M27 60L31 71', 3.2)}</>
const pompom = (x: number, y: number) => <path d={Array.from({ length: 9 }, (_, i) => `M${x} ${y}L${(x + 11 * Math.cos((i * 2 * Math.PI) / 9)).toFixed(1)} ${(y + 11 * Math.sin((i * 2 * Math.PI) / 9)).toFixed(1)}`).join('')} stroke="currentColor" strokeWidth="5" strokeLinecap="round" />

/** Key: the one of the sport (chaveEsporte, in data/iconesEsportes.ts). The sports that need a drawing of their own are in UrsaoDoEsporte.tsx. */
export const figuras: Record<string, Figura> = {
    atletismo: {
        cabeca: { em: [67, 18], giro: 8 }, tronco: [[56, 38], [46, 57]],
        bracos: { longe: [[58, 36], [74, 48], [86, 38]], perto: [[54, 36], [36, 42], [28, 56]] },
        pernas: { longe: [[46, 60], [34, 76], [12, 74]], perto: [[48, 60], [68, 66], [62, 88]] },
        cenario: chao,
    },
    basquete: {
        cabeca: { em: [38, 28], giro: -14 }, tronco: [[34, 49], [31, 65]],
        bracos: { longe: [[36, 46], [56, 38], [64, 20]], perto: [[32, 48], [20, 58], [10, 50]] },
        pernas: { longe: [[31, 70], [19, 80], [7, 92]], perto: [[33, 70], [48, 78], [42, 95]] },
        bola: { em: [66, 9], raio: 8.5 },
        cenario: <>{linha('M98 6V34', 4)}{linha('M79 26H98M82 26L85 44M95 26L92 44M85 44H92', 3)}</>,
    },
    'beisebol-e-softbol': {
        cabeca: { em: [40, 21] }, tronco: [[36, 42], [37, 60]],
        bracos: { longe: [[38, 40], [50, 42], [56, 45]], perto: [[34, 42], [42, 55], [53, 49]] },
        pernas: { longe: [[35, 64], [23, 78], [17, 95]], perto: [[39, 64], [55, 76], [61, 95]] },
        leva: taco, bola: { em: [89, 44], raio: 6.5 },
    },
    'futebol-de-campo': {
        cabeca: { em: [34, 20], giro: -10 }, tronco: [[34, 40], [42, 58]],
        bracos: { longe: [[36, 38], [52, 40], [62, 28]], perto: [[32, 40], [18, 46], [8, 36]] },
        pernas: { longe: [[42, 62], [38, 78], [34, 92]], perto: [[44, 60], [60, 66], [78, 56]] },
        bola: { em: [91, 47], raio: 8 },
        cenario: linha('M4 97H96M12 97L9 91M17 97L18 90M80 97L77 91M85 97L87 90', 3),
    },
    futsal: {
        cabeca: { em: [46, 18], giro: 10 }, tronco: [[42, 38], [42, 57]],
        bracos: { longe: [[44, 36], [60, 44], [68, 34]], perto: [[40, 38], [26, 48], [28, 62]] },
        pernas: { longe: [[40, 60], [36, 76], [32, 91]], perto: [[44, 59], [64, 60], [66, 74]] },
        bola: { em: [67, 85.5], raio: 8 }, cenario: chao,
    },
    handebol: {
        cabeca: { em: [54, 26] }, tronco: [[48, 44], [42, 60]],
        bracos: { longe: [[50, 42], [66, 46], [80, 36]], perto: [[46, 42], [30, 36], [24, 18]] },
        pernas: { longe: [[42, 64], [30, 76], [12, 80]], perto: [[44, 64], [60, 70], [54, 90]] },
        bola: { em: [20, 7.5], raio: 7 },
    },
    tenis: {
        cabeca: { em: [42, 24], giro: -8 }, tronco: [[38, 44], [36, 61]],
        bracos: { longe: [[36, 42], [22, 50], [12, 42]], perto: [[40, 44], [52, 54], [62, 43]] },
        pernas: { longe: [[34, 65], [24, 79], [14, 94]], perto: [[38, 65], [54, 75], [56, 95]] },
        leva: raquete, bola: { em: [93, 48], raio: 5.5 },
    },
    'tenis-de-mesa': {
        cabeca: { em: [32, 21], giro: 6 }, tronco: [[26, 42], [24, 60]],
        bracos: { longe: [[28, 40], [42, 50], [52, 46]], perto: [[24, 42], [36, 57], [54, 50]] },
        pernas: { longe: [[22, 64], [15, 80], [12, 95]], perto: [[26, 64], [36, 78], [32, 95]] },
        leva: <><path d="M55 49L60 42" stroke="currentColor" strokeWidth="4.5" strokeLinecap="round" /><circle cx="65" cy="33" r="10" fill="currentColor" /></>,
        bola: { em: [86, 38], raio: 4.5 }, frente: <>{linha('M50 67H98M59 67V95M92 67V95', 5)}{linha('M79 65V56', 3)}</>,
    },
    volei: {
        cabeca: { em: [38, 36], giro: -20 }, tronco: [[29, 54], [25, 67]],
        bracos: { longe: [[28, 51], [22, 32], [36, 13]], perto: [[31, 52], [48, 58], [58, 46]] },
        pernas: { longe: [[24, 71], [14, 82], [3, 90]], perto: [[26, 71], [38, 80], [30, 96]] },
        bola: { em: [53, 9], raio: 8.5 },
        cenario: <>{linha('M70 24V97', 4)}{linha('M70 26H98M70 38H98M70 50H98M82 26V50M94 26V50', 2.4)}</>,
    },
    'volei-de-areia': {
        cabeca: { em: [44, 36], giro: -16 }, tronco: [[34, 55], [24, 68]],
        bracos: { longe: [[36, 54], [54, 62], [70, 52]], perto: [[34, 56], [52, 64], [70, 54]] },
        pernas: { longe: [[24, 72], [38, 80], [24, 90]], perto: [[24, 72], [42, 78], [46, 90]] },
        bola: { em: [74, 34], raio: 8.5 },
        cenario: <>{linha('M4 95C20 89 34 97 50 94S82 90 96 95', 5)}<circle cx="90" cy="9" r="7" fill="currentColor" /></>,
    },
    softbol: {
        cabeca: { em: [52, 20], giro: 4 }, tronco: [[46, 40], [42, 58]],
        bracos: { longe: [[48, 38], [64, 34], [78, 26]], perto: [[44, 40], [26, 46], [14, 62]] },
        pernas: { longe: [[40, 62], [28, 78], [12, 88]], perto: [[44, 62], [62, 72], [62, 94]] },
        bola: { em: [9, 73], raio: 7.5 },
        cenario: <circle cx="83" cy="22" r="9" fill="currentColor" />,
    },
    karate: {
        cabeca: { em: [40, 20] }, tronco: [[34, 40], [36, 60]],
        bracos: { longe: [[34, 40], [22, 50], [32, 56]], perto: [[38, 40], [60, 40], [84, 40]] },
        pernas: { longe: [[34, 64], [20, 76], [8, 94]], perto: [[38, 64], [58, 72], [60, 94]] },
        frente: faixa,
    },
    taekwondo: {
        cabeca: { em: [20, 30], giro: -28 }, tronco: [[28, 46], [42, 62]],
        bracos: { longe: [[30, 44], [42, 38], [48, 46]], perto: [[27, 48], [18, 60], [28, 66]] },
        pernas: { longe: [[44, 66], [46, 80], [42, 95]], perto: [[44, 62], [64, 40], [88, 14]] },
        frente: corte('M34 68L49 52', 5),
    },
    'rugby-sevens': {
        cabeca: { em: [64, 20], giro: 12 }, tronco: [[52, 40], [42, 58]],
        bracos: { longe: [[54, 38], [72, 44], [84, 34]], perto: [[48, 40], [32, 50], [46, 60]] },
        pernas: { longe: [[42, 62], [30, 78], [10, 78]], perto: [[44, 62], [64, 68], [60, 90]] },
        frente: <><ellipse cx="53" cy="52" rx="14" ry="9" transform="rotate(-38 53 52)" fill="currentColor" stroke="var(--corte)" strokeWidth="3.5" />{corte('M48 56L58 48', 2.4)}</>,
    },
    'rugby-xv': {
        cabeca: { em: [28, 24], giro: -8 }, tronco: [[26, 44], [30, 60]],
        bracos: { longe: [[28, 42], [42, 44], [48, 34]], perto: [[24, 44], [12, 52], [6, 42]] },
        pernas: { longe: [[30, 64], [24, 80], [20, 95]], perto: [[32, 63], [46, 70], [58, 62]] },
        bola: { em: [64, 44], raio: 6.5 },
        cenario: linha('M75 8V96M95 8V96M75 58H95', 5),
    },
    cheerleading: {
        cabeca: { em: [50, 28] }, tronco: [[48, 48], [48, 62]],
        bracos: { longe: [[52, 46], [66, 34], [78, 18]], perto: [[44, 46], [30, 34], [18, 18]] },
        pernas: { longe: [[50, 66], [60, 80], [64, 95]], perto: [[46, 66], [36, 80], [32, 95]] },
        cenario: <>{pompom(80, 13)}{pompom(16, 13)}</>,
    },
}
