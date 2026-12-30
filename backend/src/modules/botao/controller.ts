import { randomBytes } from "node:crypto";
import { and, count, eq, isNull, lt, sql } from "drizzle-orm";
import { partidas_champions_leugue as partidas } from "../../db/schema";
import { db, first } from "../../services/db";
import type { Lado, Lance, Mesa } from "../../types/botao";
import { ConflictError, ForbiddenError, NotFoundError } from "../organizations/controller";
import { acabou, placarDe, podeJogar } from "./validation";

/** A match nobody touches for this long is over. */
const HORAS_PARADA = 1;
/** Matches at the same time. More than this is not people playing, and the table must stay small. */
const LIMITE = 200;

const sorteio = (bytes: number) => randomBytes(bytes).toString("base64url");
const parada = () => lt(partidas.atualizada_em, sql`now() - make_interval(hours => ${HORAS_PARADA})`);
const agora = { versao: sql`${partidas.versao} + 1`, atualizada_em: sql`now()` };

/** What both devices see. The keys never leave the server by here. */
export interface Situacao extends Mesa {
    versao: number;
    /** The atlética of each side, or null while they have not chosen. The match begins with the two. */
    casa: string | null;
    fora: string | null;
}

/** Erases the abandoned matches. It runs every time somebody opens the game, so there is no job to schedule. */
export async function limpar(): Promise<void> {
    await db.delete(partidas).where(parada());
}

async function achar(id: string) {
    const partida = await first(db.select().from(partidas).where(eq(partidas.id, id)));
    if (!partida) throw new NotFoundError(`Match ${id} not found`);
    return partida;
}

const ladoDe = (partida: { chave_casa: string; chave_fora: string | null }, chave: unknown): Lado => {
    if (typeof chave === "string" && chave === partida.chave_casa) return 0;
    if (typeof chave === "string" && chave === partida.chave_fora) return 1;
    throw new ForbiddenError("This key is not of this match");
};

/** Who opens the link starts: the other one is still coming back from sending it. */
export async function criar(): Promise<{ id: string; chave: string } | null> {
    await limpar();
    const [{ total }] = await db.select({ total: count() }).from(partidas);
    if (total >= LIMITE) return null;
    const [id, chave] = [sorteio(6), sorteio(18)];
    await db.insert(partidas).values({ id, chave_casa: chave, mesa: { rodada: 1, saida: 1, lance: null } });
    return { id, chave };
}

export async function ver(id: string): Promise<Situacao> {
    const { versao, atletica_casa, atletica_fora, mesa } = await achar(id);
    return { ...mesa, versao, casa: atletica_casa, fora: atletica_fora };
}

/** For how long a question waits for something new, and how often it looks, in ms. */
const ESPERA = 4000;
const PASSO = 120;

/** Answers as soon as the match goes past `versao`, or null after a while: the flick of one device is on the other almost at once. `desistiu`: nobody is waiting any more. */
export async function esperar(id: string, versao: number, desistiu: () => boolean): Promise<Situacao | null> {
    const fim = Date.now() + ESPERA;
    for (;;) {
        const situacao = await ver(id);
        if (situacao.versao !== versao) return situacao;
        if (desistiu() || Date.now() + PASSO > fim) return null;
        await new Promise((resolve) => setTimeout(resolve, PASSO));
    }
}

/** The place of team 1, for the first one who asks, with the atlética they play with. */
export async function entrar(id: string, atletica: string): Promise<{ chave: string }> {
    const chave = sorteio(18);
    const [entrou] = await db
        .update(partidas)
        .set({ ...agora, chave_fora: chave, atletica_fora: atletica })
        .where(and(eq(partidas.id, id), isNull(partidas.chave_fora), sql`${partidas.atletica_casa} is distinct from ${atletica}`))
        .returning({ id: partidas.id });
    if (entrou) return { chave };
    await achar(id);
    throw new ConflictError("This match already has two people, or this atlética");
}

/** The atlética of who created the match, which is chosen after the link is sent. Sending the same one again is fine. */
export async function escolher(id: string, chave: unknown, atletica: string): Promise<void> {
    const partida = await achar(id);
    if (ladoDe(partida, chave) !== 0) throw new ForbiddenError("This side chose when it came in");
    if (partida.atletica_casa === atletica) return;
    const [escolheu] = await db
        .update(partidas)
        .set({ ...agora, atletica_casa: atletica })
        .where(and(eq(partidas.id, id), isNull(partidas.atletica_casa), sql`${partidas.atletica_fora} is distinct from ${atletica}`))
        .returning({ id: partidas.id });
    if (!escolheu) throw new ConflictError("The other side already has this atlética, or this one is chosen");
}

/** Changes the table only if nobody did it since it was read. */
async function trocar(id: string, versao: number, mesa: Mesa): Promise<void> {
    const [trocou] = await db
        .update(partidas)
        .set({ ...agora, mesa })
        .where(and(eq(partidas.id, id), eq(partidas.versao, versao)))
        .returning({ id: partidas.id });
    if (!trocou) throw new ConflictError("The match changed in the meantime");
}

/** One flick, over the one before it. Sending the same one again is fine: the first answer may have been lost on the way. */
export async function jogar(id: string, chave: unknown, rodada: unknown, lance: Lance): Promise<void> {
    const partida = await achar(id);
    const { mesa, versao, atletica_casa, atletica_fora } = partida;
    const lado = ladoDe(partida, chave);
    const feito = mesa.lance;
    if (rodada === mesa.rodada && feito && feito.n === lance.n && feito.peca === lance.peca && feito.vx === lance.vx && feito.vy === lance.vy) return;
    if (!atletica_casa || !atletica_fora || rodada !== mesa.rodada || !podeJogar(mesa, lado, lance)) throw new ConflictError("This flick is not of now");
    await trocar(id, versao, { ...mesa, lance });
}

/** The same two people, again: who lost starts. */
export async function revanche(id: string, chave: unknown): Promise<void> {
    const partida = await achar(id);
    ladoDe(partida, chave);
    const { mesa, versao } = partida;
    if (!acabou(mesa)) throw new ConflictError("The match is not over");
    const [casa, fora] = placarDe(mesa);
    await trocar(id, versao, { rodada: mesa.rodada + 1, saida: casa > fora ? 1 : 0, lance: null });
}

/** Somebody left: the match is erased, and the other device finds out by not finding it. */
export async function sair(id: string, chave: unknown): Promise<void> {
    ladoDe(await achar(id), chave);
    await db.delete(partidas).where(eq(partidas.id, id));
}
