import type { ReactNode } from 'react'
import { cx } from '../../../lib/cx'
import { figuras, type Figura, type Ponto } from './figuras'

const caminho = (pontos: readonly Ponto[]) => pontos.map(([x, y], i) => `${i ? 'L' : 'M'}${x} ${y}`).join('')

/** An arm or a leg. The ones in front of the body have a cut around them, in the colour of what is behind the drawing. */
function Membro({ pontos, largura, perto }: { pontos: readonly Ponto[]; largura: number; perto?: boolean }) {
    const d = caminho(pontos)
    return (
        <g fill="none" strokeLinecap="round" strokeLinejoin="round">
            {perto && <path d={d} stroke="var(--corte)" strokeWidth={largura + 5} />}
            <path d={d} stroke="currentColor" strokeWidth={largura} />
        </g>
    )
}

const BRACO = 9.5
const PERNA = 11.5

/** Head from the side: two ears and the muzzle. No eyes and no mouth. */
function Perfil({ em: [x, y], giro = 0, raio: r = 12 }: { em: Ponto; giro?: number; raio?: number }) {
    return (
        <g transform={`translate(${x} ${y}) rotate(${giro})`} fill="currentColor">
            <circle cx={-r * 0.74} cy={-r * 0.74} r={r * 0.42} />
            <circle cx={r * 0.4} cy={-r * 0.95} r={r * 0.42} />
            <circle r={r} />
            <rect x={r * 0.2} y={-r * 0.18} width={r * 1.15} height={r * 0.86} rx={r * 0.42} />
        </g>
    )
}

/** Head from the front: two ears and the nose. */
function Frente({ em: [x, y], raio: r }: { em: Ponto; raio: number }) {
    return (
        <g transform={`translate(${x} ${y})`} fill="currentColor">
            <circle cx={-r * 0.78} cy={-r * 0.72} r={r * 0.42} />
            <circle cx={r * 0.78} cy={-r * 0.72} r={r * 0.42} />
            <circle r={r} />
            <ellipse cy={r * 0.32} rx={r * 0.4} ry={r * 0.27} fill="var(--corte)" />
        </g>
    )
}

function Bola({ em: [cx, cy], raio }: NonNullable<Figura['bola']>) {
    return <circle cx={cx} cy={cy} r={raio} fill="currentColor" stroke="var(--corte)" strokeWidth="3" paintOrder="stroke" />
}

function DeLado({ cabeca, tronco, bracos = {}, pernas = {}, leva, bola, cenario, frente }: Figura) {
    return (
        <>
            {cenario}
            {bracos.longe && <Membro pontos={bracos.longe} largura={BRACO} />}
            {pernas.longe && <Membro pontos={pernas.longe} largura={PERNA} />}
            <path d={caminho(tronco)} stroke="currentColor" strokeWidth="25" strokeLinecap="round" />
            {pernas.perto && <Membro pontos={pernas.perto} largura={PERNA} perto />}
            <Perfil {...cabeca} />
            {frente}
            {leva}
            {bracos.perto && <Membro pontos={bracos.perto} largura={BRACO} perto />}
            {bola && <Bola {...bola} />}
        </>
    )
}

const ondas = 'M4 74C13 65 22 65 31 74S49 83 58 74S78 65 96 74M4 91C13 82 22 82 31 91S49 100 58 91S78 82 96 91'
const agua = <path d={ondas} fill="none" stroke="currentColor" strokeWidth="6" strokeLinecap="round" />

/** Standing, from the front, in a gi: the judoka with the hands on the belt; the jiu-jitsu one, with the arms ahead, in guard. */
function DeQuimono({ guarda }: { guarda?: boolean }) {
    return (
        <>
            <Membro pontos={[[41, 70], [guarda ? 30 : 37, 92]]} largura={14} />
            <Membro pontos={[[59, 70], [guarda ? 70 : 63, 92]]} largura={14} />
            <path d="M50 45V64" stroke="currentColor" strokeWidth="35" strokeLinecap="round" />
            {!guarda && <Membro pontos={[[33, 43], [18, 54], [32, 66]]} largura={11} />}
            <g fill="none" stroke="var(--corte)" strokeLinecap="round">
                <path d="M42 34L56 60M58 34L51 47" strokeWidth="3.4" />
                <path d="M32 63H68" strokeWidth="7" strokeLinecap="butt" />
                <path d="M48 65L43 78M52 65L57 78" strokeWidth="4" />
            </g>
            <Frente em={[50, 18]} raio={14.5} />
            {guarda ? (
                <>
                    <Membro pontos={[[32, 44], [18, 36], [22, 18]]} largura={11} />
                    <Membro pontos={[[68, 44], [84, 52], [90, 36]]} largura={11} />
                </>
            ) : <Membro pontos={[[67, 43], [82, 54], [68, 66]]} largura={11} />}
        </>
    )
}

/** With a headset, holding the controller. */
function DeVideogame() {
    return (
        <>
            <path d="M50 52V62" stroke="currentColor" strokeWidth="40" strokeLinecap="round" />
            <Frente em={[50, 28]} raio={19} />
            <g fill="none">
                <path d="M27 28A23.5 23.5 0 0 1 73 28" stroke="var(--corte)" strokeWidth="9.5" />
                <path d="M27 28A23.5 23.5 0 0 1 73 28" stroke="currentColor" strokeWidth="4.5" />
            </g>
            {[21, 69].map((x) => <rect key={x} x={x} y="21" width="10" height="18" rx="5" fill="currentColor" stroke="var(--corte)" strokeWidth="3" />)}
                <path d="M34 62H66C75 62 79 75 79 84C79 94 70 94 66 86H34C30 94 21 94 21 84C21 75 25 62 34 62Z" fill="currentColor" stroke="var(--corte)" strokeWidth="5" />
                <path d="M36 69V79M31 74H41" stroke="var(--corte)" strokeWidth="3" strokeLinecap="round" />
                <g fill="var(--corte)"><circle cx="61" cy="77" r="2.4" /><circle cx="67" cy="71" r="2.4" /></g>
                <Membro pontos={[[23, 62], [15, 72], [23, 81]]} largura={9} perto />
                <Membro pontos={[[77, 62], [85, 72], [77, 81]]} largura={9} perto />
        </>
    )
}

const especiais: Record<string, ReactNode> = {
    judo: <DeQuimono />,
    'jiu-jitsu': <DeQuimono guarda />,
    cybears: <DeVideogame />,
    fifa: <DeVideogame />,
    natacao: (
        <>
            <path d="M8 55L46 49" stroke="currentColor" strokeWidth="17" strokeLinecap="round" />
            <Perfil em={[66, 45]} giro={-4} />
            <Membro pontos={[[42, 47], [52, 20], [80, 22]]} largura={10} perto />
            {agua}
        </>
    ),
    'polo-aquatico': (
        <>
            <path d="M40 56V66" stroke="currentColor" strokeWidth="26" strokeLinecap="round" />
            <Perfil em={[42, 34]} giro={-10} />
            <Membro pontos={[[32, 54], [18, 56], [10, 46]]} largura={BRACO} perto />
            <Membro pontos={[[48, 54], [66, 44], [70, 24]]} largura={BRACO} perto />
            <Bola em={[72, 10]} raio={9} />
            {agua}
        </>
    ),
    xadrez: (
        <>
            <path d="M30 48V66" stroke="currentColor" strokeWidth="29" strokeLinecap="round" />
            <path d="M8 81H94M18 81V97M84 81V97" fill="none" stroke="var(--corte)" strokeWidth="11" strokeLinecap="round" />
            <Perfil em={[38, 25]} giro={10} raio={14} />
            <Membro pontos={[[32, 53], [51, 62], [49, 43]]} largura={BRACO} perto />
            <path d="M8 80H94M18 80V97M84 80V97" fill="none" stroke="currentColor" strokeWidth="5.5" strokeLinecap="round" />
            <path d="M69 75C68 66 76 64 75 58C72 61 69 62 66 63C63 63 61 61 62 58L68 49L69 42L74 46C84 47 89 60 86 75Z" fill="currentColor" />
        </>
    ),
}

/**
 * The Ursão playing a sport, one drawing for each: a pictogram with ears and muzzle, no face, no uniform and nobody in
 * particular. Drawn with the colour of the text; the cuts between the limbs have the colour of the background (`--corte`).
 * For small sizes, in the lists of modalities; the cards of /times have a whole scene (CenaDoUrsao).
 */
export default function UrsaoDoEsporte({ esporte, className }: { esporte: string; className?: string }) {
    const chave = esporte === 'beisebol' ? 'beisebol-e-softbol' : esporte
    const desenho = especiais[chave] ?? <DeLado {...(figuras[chave] ?? figuras.atletismo)} />
    return <svg viewBox="-3 -5 106 106" aria-hidden="true" className={cx('block overflow-visible', className)}>{desenho}</svg>
}
