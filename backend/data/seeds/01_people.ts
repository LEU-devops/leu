import { users } from "../../src/db/schema";
import { db } from "../../src/services/db";
import { hashPassword } from "../../src/utils/passwords";
import { DEV_EMAIL, PEOPLE, SEED_PASSWORD, type PersonKey } from "../seed-utils";

/** Course of the people shown in the boards of the site. */
const COURSES: Partial<Record<PersonKey, string>> = {
    dev: "Computação", mariana: "Química", rafael: "Mecânica", beatriz: "Civil", lucas: "Alimentos", camila: "Produção", gabriel: "Elétrica",
    thiago: "Elétrica", larissa: "Computação", joao: "Elétrica", fernanda: "Computação", bruno: "Elétrica",
    isabela: "Alimentos", gustavo: "Alimentos", carolina: "Alimentos",
    matheus: "Produção", amanda: "Manufatura", felipe: "Mecânica", natalia: "Mecânica", vinicius: "Civil", leticia: "Civil",
    rodrigo: "Controle e Automação", daniela: "Ambiental", eduardo: "Agrícola", sofia: "Química",
};

/**
 * Every sample user logs in with the password "123456". The LEU president is registered before, by
 * scripts/seed.ts; if their e-mail is one of these, the account typed there is kept.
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
        course: COURSES[person.key] ?? null,
    }))).onConflictDoNothing({ target: users.email });
}
