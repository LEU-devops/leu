import type { Request } from "express";

/**
 * The address the request comes from. Vercel fills both headers and does not let the visitor choose them;
 * the first one also stays right with another proxy in front.
 */
export function clientIp(req: Request): string {
    const header = req.headers["x-vercel-forwarded-for"] ?? req.headers["x-forwarded-for"];
    const first = (Array.isArray(header) ? header[0] : header)?.split(",")[0]?.trim();
    return first || req.socket.remoteAddress || "unknown";
}
