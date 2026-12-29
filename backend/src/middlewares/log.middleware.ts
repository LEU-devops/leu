import type { NextFunction, Request, Response } from "express";

/**
 * One line per answer: method, route, status and time. The route is the pattern ("/users/:publicId/profile"),
 * never the address, which may have personal data; the body, the token and the search are never written.
 */
export function logMiddleware(req: Request, res: Response, next: NextFunction) {
    const start = Date.now();
    res.on("finish", () => {
        const { mount, route } = res.locals as { mount?: string; route?: string };
        const pattern = route ?? (req.route ? `${mount ?? ""}${req.route.path}` : "(no route)");
        console.log(`[${req.method}] ${pattern} ${res.statusCode} ${Date.now() - start}ms`);
    });
    next();
}
