import { useEffect, useRef, useState, type FocusEvent, type PointerEvent } from 'react'
import { menosMovimento } from '../../../lib/rolar'

/** In ms. How long a card takes to be torn and to close, as in `marca-de-garra` (styles/base.css). */
const RASGO = 200
const FECHO = 120
/** A mouse that only crosses a card, or a finger that is scrolling the page, does not claw it. */
const PARADA = 60

/** A card is known by the function that tears it and closes it. */
type Cartao = (rasgado: boolean) => void

/** The one card that is torn, tearing or closing. */
let dono: Cartao | null = null
let fase: 'abrindo' | 'aberta' | 'fechando' = 'aberta'
/** The card under the mouse, the finger or the keyboard now: only it can be the next. */
let querendo: Cartao | null = null
let relogio: number | undefined

const depois = (ms: number, fazer: () => void) => { relogio = window.setTimeout(fazer, menosMovimento() ? 0 : ms) }

function proximo() {
    dono = querendo
    if (!dono) return
    fase = 'abrindo'
    dono(true)
    depois(RASGO, () => {
        fase = 'aberta'
        if (querendo !== dono) fechar()
    })
}

function fechar() {
    fase = 'fechando'
    dono?.(false)
    depois(FECHO, proximo)
}

function querer(cartao: Cartao) {
    querendo = cartao
    if (!dono) proximo()
    else if (dono !== cartao && fase === 'aberta') fechar()
}

function largar(cartao: Cartao) {
    if (querendo === cartao) querendo = null
    if (dono === cartao && fase === 'aberta') fechar()
}

/** A click does not wait for its turn: whatever was torn closes at once. */
function assumir(cartao: Cartao) {
    window.clearTimeout(relogio)
    if (dono !== cartao) dono?.(false)
    dono = querendo = cartao
    fase = 'aberta'
    cartao(true)
}

/** Gives the turn back, whatever the card was doing. */
function soltar(cartao: Cartao) {
    if (querendo === cartao) querendo = null
    if (dono !== cartao) return
    window.clearTimeout(relogio)
    cartao(false)
    proximo()
}

/**
 * The claw of the teams to choose from (EscolhaNaipe): only one card is torn at a time. If the mouse goes to another one before the first is done, the
 * second waits for it, and is only torn if the mouse is still there. This is about the picture: the click of the card is
 * never held back. The turn is given back when the card leaves the page and when the browser tab is hidden.
 */
export function useUmaGarraPorVez() {
    const [rasgado, setRasgado] = useState(false)
    const parada = useRef<number | undefined>(undefined)

    const pedir = (ms: number) => {
        window.clearTimeout(parada.current)
        parada.current = window.setTimeout(() => querer(setRasgado), ms)
    }
    const sair = () => {
        window.clearTimeout(parada.current)
        largar(setRasgado)
    }

    useEffect(() => {
        const aoEsconder = () => {
            if (!document.hidden) return
            window.clearTimeout(parada.current)
            soltar(setRasgado)
        }
        document.addEventListener('visibilitychange', aoEsconder)
        return () => {
            document.removeEventListener('visibilitychange', aoEsconder)
            window.clearTimeout(parada.current)
            soltar(setRasgado)
        }
    }, [])

    return {
        rasgado,
        assumir: () => {
            window.clearTimeout(parada.current)
            assumir(setRasgado)
        },
        eventos: {
            onPointerEnter: (e: PointerEvent) => { if (e.pointerType === 'mouse') pedir(PARADA) },
            onPointerDown: (e: PointerEvent) => { if (e.pointerType !== 'mouse') pedir(PARADA) },
            onPointerLeave: sair,
            onPointerCancel: sair,
            onFocus: (e: FocusEvent) => { if (e.currentTarget.matches(':focus-visible')) pedir(0) },
            onBlur: sair,
        },
    }
}
