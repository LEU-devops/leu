import { asc, eq, sql } from "drizzle-orm";
import { matches, modalities, sports } from "../../db/schema";
import { db } from "../../services/db";
import { bracketMatches, type BracketMatch } from "../modalities/controller";

/** A match of any modality, with the modality's name and default duration for display outside its bracket. */
export interface ScheduledMatch extends BracketMatch {
    modality_name: string;
    modality_minutes: number;
}

/** Every match of every modality of an edition, scheduled ones first in chronological order. */
export async function listMatches(editionId: number): Promise<ScheduledMatch[]> {
    const [rows, names] = await Promise.all([
        bracketMatches(eq(matches.edition_id, editionId))
            .orderBy(sql`${matches.scheduled_at} asc nulls last`, asc(matches.modality_code), asc(matches.round), asc(matches.position)),
        db.select({ code: modalities.code, name: modalities.name, minutes: sports.default_minutes }).from(modalities).innerJoin(sports, eq(sports.id, modalities.sport_id)),
    ]);
    const byCode = new Map(names.map((modality) => [modality.code, modality]));
    return rows.map((match) => ({ ...match, modality_name: byCode.get(match.modality_code)!.name, modality_minutes: byCode.get(match.modality_code)!.minutes }));
}
