import { users } from "../../src/db/schema";
import { db } from "../../src/services/db";
import { hashPassword } from "../../src/utils/passwords";
import { DEV_EMAIL, PEOPLE, SEED_PASSWORD } from "../seed-utils";

/**
 * Every user logs in with the password "123456". `dev@test.com` is the LEU president
 * (02_organizations), so it manages every entity and the Copas.
 */
export async function seedPeople(): Promise<void> {
    const password = await hashPassword(SEED_PASSWORD);
    await db.insert(users).values(PEOPLE.map((person, index) => ({
        email: person.email,
        nickname: person.nickname,
        full_name: person.full_name,
        password,
        ra: person.email === DEV_EMAIL ? "000000" : String(200000 + index * 137),
        cpf: null,
        profile_photo_url: null,
    })));
}
