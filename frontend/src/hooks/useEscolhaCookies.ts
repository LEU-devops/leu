import { useSyncExternalStore } from 'react'
import { escolhaAtual, ouvirEscolha } from '../lib/escolhaCookies'

/** The visitor's answer about the optional cookies; null while there is none. */
export const useEscolhaCookies = () => useSyncExternalStore(ouvirEscolha, escolhaAtual)
