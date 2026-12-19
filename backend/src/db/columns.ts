import { customType } from "drizzle-orm/pg-core";

/** A point in time, read and written as an ISO 8601 UTC string ("2026-11-07T17:00:00.000Z"), as the API sends it. */
export const isoTimestamp = customType<{ data: string; driverData: string }>({
    dataType: () => "timestamp with time zone",
    fromDriver: (value) => new Date(value).toISOString(),
});
