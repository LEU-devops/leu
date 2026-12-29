import assert from "node:assert/strict";
import test, { mock } from "node:test";

import { logFailures } from "./mail";

test("a failed e-mail is logged without the address of the person", () => {
    const lines: string[] = [];
    mock.method(console, "error", (...parts: unknown[]) => lines.push(parts.map((part) => (part instanceof Error ? part.stack : JSON.stringify(part))).join(" ")));
    logFailures([
        { status: "fulfilled", value: { error: { name: "validation_error", message: "Invalid `to`: ana@leu.test" } } },
        { status: "rejected", reason: new TypeError("could not send to ana@leu.test") },
        { status: "fulfilled", value: { error: null } },
    ]);
    mock.restoreAll();
    assert.equal(lines.length, 2);
    assert.match(lines[0], /validation_error/);
    assert.match(lines[1], /TypeError/);
    assert.ok(!lines.join().includes("ana@"));
});
