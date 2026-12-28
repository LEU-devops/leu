import type { users } from "../db/schema";

/** Row of `users`. */
export type User = typeof users.$inferSelect;

export type UserPayload = Pick<User, "email" | "public_id" | "nickname" | "full_name" | "profile_photo_url">;
