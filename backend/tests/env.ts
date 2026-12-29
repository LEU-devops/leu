/**
 * Settings of the tests that need a database (`npm run test:db`). Import this file before anything of src.
 * They erase every table, so they use their own database, "leu_test", and only on this computer.
 */
import { config } from "dotenv";
import { assertLocalDatabase } from "../src/db/config";

config({ quiet: true });

const url = new URL(process.env.DATABASE_URL ?? "postgres://postgres:postgres@127.0.0.1:5432/leu");
url.pathname = "/leu_test";
url.search = "";
assertLocalDatabase(url.toString());

process.env.NODE_ENV = "test";
process.env.DATABASE_URL = url.toString();
process.env.JWT_SECRET = "only-for-the-tests-".padEnd(48, "x");
// Nothing leaves this computer: the outside services are answered by the tests (see support.ts).
delete process.env.RESEND_API_KEY;
delete process.env.TURNSTILE_SECRET_KEY;
