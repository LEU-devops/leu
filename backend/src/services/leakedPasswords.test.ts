import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import test, { afterEach, mock } from "node:test";

import { isLeakedPassword } from "./leakedPasswords";

const PASSWORD = "password123456";

const answer = (fetch: typeof globalThis.fetch) => mock.method(globalThis, "fetch", fetch);

afterEach(() => mock.restoreAll());

test("only the first 5 characters of the hash leave the server", async () => {
    const fetch = answer(async () => new Response(""));
    await isLeakedPassword(PASSWORD);
    const [url, options] = fetch.mock.calls[0].arguments;
    assert.match(String(url), /^https:\/\/api\.pwnedpasswords\.com\/range\/[0-9A-F]{5}$/);
    assert.equal(options?.body, undefined);
});

test("a password in the list is leaked; the padding lines, with zero, are not", async () => {
    const hash = createHash("sha1").update(PASSWORD).digest("hex").toUpperCase();
    answer(async () => new Response(`0018A45C4D1DEF81644B54AB7F969B88D65:3\r\n${hash.slice(5)}:42\r\n`));
    assert.equal(await isLeakedPassword(PASSWORD), true);
    mock.restoreAll();
    answer(async () => new Response(`${hash.slice(5)}:0\r\n`));
    assert.equal(await isLeakedPassword(PASSWORD), false);
});

test("the password is accepted when the service fails or takes more than 2 seconds, and the notice has no personal data", async () => {
    const warnings: string[] = [];
    mock.method(console, "warn", (...parts: unknown[]) => warnings.push(parts.map(String).join(" ")));
    answer(async () => new Response("", { status: 503 }));
    assert.equal(await isLeakedPassword(PASSWORD), false);
    mock.method(globalThis, "fetch", (_url: unknown, init?: RequestInit) => new Promise((_resolve, reject) => {
        const keepAlive = setTimeout(() => {}, 10_000);
        init!.signal!.addEventListener("abort", () => {
            clearTimeout(keepAlive);
            reject(init!.signal!.reason);
        });
    }));
    const start = Date.now();
    assert.equal(await isLeakedPassword(PASSWORD), false);
    assert.ok(Date.now() - start < 2_500);
    assert.equal(warnings.length, 2);
    assert.ok(warnings.every((line) => !line.includes(PASSWORD) && !line.includes("range/")));
});
