import { Response, NextFunction, Request } from "express";
import { verifyToken } from "../utils/jwt";


export function authMiddleware(
    req: Request,
    res: Response,
    next: NextFunction
) {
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

/**
 * For public routes whose answer depends on who asks: fills `req.user` when a valid token
 * comes, and otherwise goes on as an anonymous visitor (an expired token must not send a
 * visitor of a public page to the login).
 */
export function optionalAuthMiddleware(req: Request, _res: Response, next: NextFunction) {
    const authHeader = req.headers.authorization;
    if (authHeader?.startsWith("Bearer ")) {
        try {
            req.user = verifyToken(authHeader.split(" ")[1]);
        } catch {
            req.user = undefined;
        }
    }
    next();
}
