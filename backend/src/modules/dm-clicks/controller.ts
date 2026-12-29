import { and, desc, gte, lt, sql } from "drizzle-orm";
import { cliques_dm } from "../../db/schema";
import { db } from "../../services/db";
import type { TeamPage } from "../../types/teams";
import { ValidationError } from "../organizations/controller";
import { monthRange } from "./validation";

/** One more click today, in the time of Brasília. */
export async function countDmClick(time: TeamPage): Promise<void> {
    await db
        .insert(cliques_dm)
        .values({ time, dia: sql`(now() at time zone 'America/Sao_Paulo')::date`, total: 1 })
        .onConflictDoUpdate({ target: [cliques_dm.time, cliques_dm.dia], set: { total: sql`${cliques_dm.total} + 1` } });
}

/** Clicks of each team, the most clicked first, in a month ("2026-12") or since the beginning. */
export async function listDmClicks(month?: string) {
    const range = month === undefined ? undefined : monthRange(month);
    if (month !== undefined && !range) throw new ValidationError("mes must be like 2026-12");
    const total = sql<number>`sum(${cliques_dm.total})::int`;
    const times = await db
        .select({ time: cliques_dm.time, total })
        .from(cliques_dm)
        .where(range && and(gte(cliques_dm.dia, range.from), lt(cliques_dm.dia, range.until)))
        .groupBy(cliques_dm.time)
        .orderBy(desc(total), cliques_dm.time);
    return { mes: month ?? null, total: times.reduce((sum, row) => sum + row.total, 0), times };
}
