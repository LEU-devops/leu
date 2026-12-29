import { Response, NextFunction, Request } from "express";
import { verifyToken } from "../utils/jwt";

/** The answer depends on who asks: no browser or server in between keeps it for someone else. */
export function noStore(_req: Request, res: Response, next: NextFunction) {
    res.set("Cache-Control", "no-store");
    next();
}

/** Fills `req.user` when there is a valid token; anyone else goes on as a visitor. */
export function optionalAuthMiddleware(req: Request, res: Response, next: NextFunction) {
    res.set("Cache-Control", "no-store");
    const authHeader = req.headers.authorization;
    if (authHeader?.startsWith("Bearer ")) {
        try {
            req.user = verifyToken(authHeader.split(" ")[1]);
        } catch {
            // Invalid or expired token: visitor.
        }
    }
    next();
}

export function authMiddleware(
    req: Request,
    res: Response,
    next: NextFunction
) {
    res.set("Cache-Control", "no-store");
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
        return res.status(401).json({ message: "Unauthorized" });
    }

    const token = authHeader.split(" ")[1];

    try {
        const payload = verifyToken(token);
        req.user = payload;
        next();
    } catch {
        return res.status(401).json({ message: "Invalid or expired token" });
    }
}
