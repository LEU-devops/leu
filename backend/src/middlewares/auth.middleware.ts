import { Response, NextFunction, Request } from "express";
import { verifyToken } from "../utils/jwt";


/** Fills `req.user` when there is a valid token; anyone else goes on as a visitor. */
export function optionalAuthMiddleware(req: Request, _res: Response, next: NextFunction) {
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
