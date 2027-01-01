import { asc, eq } from "drizzle-orm";
import { time_slots } from "../../db/schema";
import { db } from "../../services/db";
import type { TimeSlot } from "../../types/competition";

/**
 * The default start times of an edition. They are written with the rest of the edition's setup
 * (see editions/setup.ts); here they are only listed.
 */
export async function listTimeSlots(editionId: number): Promise<TimeSlot[]> {
    return db.select().from(time_slots).where(eq(time_slots.edition_id, editionId)).orderBy(asc(time_slots.starts_at));
}
