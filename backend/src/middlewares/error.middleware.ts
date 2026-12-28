import { randomBytes } from "node:crypto";
import { STATUS_CODES } from "node:http";
import { NextFunction, Request, Response } from "express";

/** Errors a module router did not translate (e.g. thrown by a shared helper of another module). */
const STATUS_BY_NAME: Record<string, number> = {
    "Permission Error": 403,
    "Validation Error": 400,
    "Not Found Error": 404,
    "Conflict Error": 409,
    "Forbidden Error": 403,
};

/**
 * What the log keeps of an unexpected error: everything that helps to find it, without the values of the query
 * (`params`, and `detail` of the database), which may be data of people.
 */
function describe(error: unknown): string {
    if (!(error instanceof Error)) return `${typeof error} thrown`;
    const { query, code, cause } = error as { query?: string; code?: string; cause?: unknown };
    const frames = (error.stack ?? "").split("\n").filter((line) => /^\s+at /.test(line)).join("\n");
    const title = query === undefined ? `${error.name}: ${error.message}` : `Failed query: ${query}`;
    const origin = cause === undefined ? "" : `\ncaused by ${describe(cause)}`;
    return `${title}${code ? ` (${code})` : ""}\n${frames}${origin}`;
}

// Express only treats it as an error handler with the four parameters.
// eslint-disable-next-line @typescript-eslint/no-unused-vars
export function errorMiddleware(err: Error & { status?: unknown }, _req: Request, res: Response, _next: NextFunction) {
    const known = STATUS_BY_NAME[err.name];
    // Express and its body parser: invalid JSON (400), too large (413), malformed address (400)...
    const ofRequest = typeof err.status === "number" && err.status >= 400 && err.status < 500 ? err.status : undefined;

    if (!known && !ofRequest) {
        const code = randomBytes(4).toString("hex");
        console.error(`[error ${code}] ${describe(err)}`);
        if (res.headersSent) res.destroy();
        else res.status(500).json({ message: "Unexpected error", code });
    }
    else if (res.headersSent) res.destroy();
    else if (known) res.status(known).json({ message: err.message });
    else res.status(ofRequest!).json({ message: STATUS_CODES[ofRequest!] });
}
