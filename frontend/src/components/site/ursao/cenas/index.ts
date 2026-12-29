import { atletismo } from './atletismo'
import { basquete } from './basquete'
import { beisebol } from './beisebol'
import { cybears } from './cybears'
import { futebol } from './futebol'
import { futsal } from './futsal'
import { handebol } from './handebol'
import { judo } from './judo'
import type { Cena } from './motor'
import { natacao } from './natacao'
import { rugby } from './rugby'
import { tenis } from './tenis'
import { tenisDeMesa } from './tenisDeMesa'
import { volei } from './volei'
import { xadrez } from './xadrez'

/** The scene of each sport, by its key (chaveEsporte, in data/iconesEsportes.ts). */
export const cenas: Record<string, Cena> = {
    atletismo, basquete, 'beisebol-e-softbol': beisebol, cybears, 'futebol-de-campo': futebol, futsal, handebol, judo, natacao, rugby, tenis, 'tenis-de-mesa': tenisDeMesa, volei, xadrez,
}
