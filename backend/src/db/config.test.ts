import assert from "node:assert/strict";
import test from "node:test";

import { assertLocalDatabase, isLocalDatabase } from "./config";

test("only this computer counts as a local database", () => {
    for (const host of ["localhost", "127.0.0.1", "[::1]"])
        assert.equal(isLocalDatabase(`postgres://postgres:postgres@${host}:5432/leu`), true, host);
    for (const url of [
        "postgres://u:p@db.abc.supabase.co:5432/postgres",
        "postgres://u:p@localhost.example.org:5432/leu",
        "postgres://u:p@192.168.0.10:5432/leu",
        // The driver connects to the host of the query string, not to the one before it.
        "postgres://u:p@localhost:5432/leu?host=db.abc.supabase.co",
    ])
        assert.equal(isLocalDatabase(url), false, url);
});

test("the message of a refused database does not show its password", () => {
    assert.throws(() => assertLocalDatabase("postgres://u:s3nha@db.abc.supabase.co:5432/postgres"), (error: Error) => {
        assert.match(error.message, /db\.abc\.supabase\.co/);
        assert.doesNotMatch(error.message, /s3nha/);
        return true;
    });
});
