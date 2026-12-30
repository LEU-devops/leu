import type { Lado, Lance, Mesa, Retrato } from "../../types/botao";

/** The physics runs in the browsers. Here only what no honest browser would send is refused: this is a game between friends. */

const PECAS = 11; // five buttons of each side and the ball
const FORCA_MAXIMA = 1650.01; // the last digits of a full flick can go over 1650
export const GOLS_PARA_VENCER = 2;

const isNumber = (value: unknown, min: number, max: number): value is number =>
    typeof value === "number" && Number.isFinite(value) && value >= min && value <= max;
const isInteger = (value: unknown, min: number, max: number): value is number => isNumber(value, min, max) && Number.isInteger(value);
const isPair = (value: unknown): value is [unknown, unknown] => Array.isArray(value) && value.length === 2;

function parseRetrato(raw: unknown): Retrato | null {
    const { pecas, vez, placar, ultimo } = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
    if (!Array.isArray(pecas) || pecas.length !== PECAS) return null;
    // The board is 1200 x 640, and the ball stops inside the goals.
    if (!pecas.every((peca) => isPair(peca) && isNumber(peca[0], -60, 1260) && isNumber(peca[1], -20, 660))) return null;
    if (!isInteger(vez, 0, 1)) return null;
    if (!isPair(placar) || !placar.every((gols) => isInteger(gols, 0, GOLS_PARA_VENCER))) return null;
    if (!isPair(ultimo) || !ultimo.every((peca) => isInteger(peca, 0, PECAS - 2))) return null;
    // Rebuilt field by field: nothing else that came in the body is kept.
    return {
        pecas: pecas.map(([x, y]) => [x, y]),
        vez: vez as Lado,
        placar: [placar[0] as number, placar[1] as number],
        ultimo: [ultimo[0] as number, ultimo[1] as number],
    };
}

/** The nickname of an atlética, as the site writes it ("feagri"), or null. Which ones exist is known by the site. */
export const parseAtletica = (value: unknown): string | null => (typeof value === "string" && /^[a-z]{2,12}$/.test(value) ? value : null);

/** The flick in the body of POST /botao/:id/lances, or null when it makes no sense. */
export function parseLance(body: unknown): Lance | null {
    const { n, peca, vx, vy, depois } = (body && typeof body === "object" ? body : {}) as Record<string, unknown>;
    const retrato = parseRetrato(depois);
    if (!retrato || !isInteger(n, 1, 10_000) || !isInteger(peca, 0, PECAS - 2)) return null;
    if (!isNumber(vx, -FORCA_MAXIMA, FORCA_MAXIMA) || !isNumber(vy, -FORCA_MAXIMA, FORCA_MAXIMA)) return null;
    return { n, peca, vx, vy, depois: retrato };
}

export const placarDe = (mesa: Mesa): [number, number] => mesa.lance?.depois.placar ?? [0, 0];
export const acabou = (mesa: Mesa): boolean => placarDe(mesa).includes(GOLS_PARA_VENCER);

/** Whether `lado` can put `lance` on the table: it is its turn, with a button of its own, and there is at most one goal in it. */
export function podeJogar(mesa: Mesa, lado: Lado, lance: Lance): boolean {
    const antes = placarDe(mesa);
    const gols = lance.depois.placar.map((total, i) => total - antes[i]);
    return (
        !acabou(mesa) &&
        lado === (mesa.lance?.depois.vez ?? mesa.saida) &&
        lance.n === (mesa.lance?.n ?? 0) + 1 &&
        Math.floor(lance.peca / 5) === lado &&
        gols.every((gol) => gol === 0 || gol === 1) &&
        gols[0] + gols[1] <= 1
    );
}
