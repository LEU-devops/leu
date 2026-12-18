import { asc, eq, sql } from "drizzle-orm";
import { matches, modalities } from "../../db/schema";
import { db } from "../../services/db";
import { bracketMatches, type BracketMatch } from "../modalities/controller";

/** A match of any modality, with the modality name for display outside its bracket. */
export interface ScheduledMatch extends BracketMatch {
    modality_name: string;
}

/** Every match of every modality of an edition, scheduled ones first in chronological order. */
export async function listMatches(editionId: number): Promise<ScheduledMatch[]> {
    const [rows, names] = await Promise.all([
        bracketMatches(eq(matches.edition_id, editionId))
            .orderBy(sql`${matches.scheduled_at} asc nulls last`, asc(matches.modality_code), asc(matches.round), asc(matches.position)),
        db.select({ code: modalities.code, name: modalities.name }).from(modalities),
    ]);
    const nameByCode = new Map(names.map((modality) => [modality.code, modality.name]));
    return rows.map((match) => ({ ...match, modality_name: nameByCode.get(match.modality_code)! }));
}
