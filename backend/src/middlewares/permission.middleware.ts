import { Request, Response, NextFunction } from "express";
import { isLeuBoardMember } from "../modules/contacts/controller";
import { canManageCopas } from "../modules/organizations/controller";

/**
 * Requires `authMiddleware` to have run first. Responds 403 unless the logged-in user manages the
 * Copas: presidents and sports directors of the LEU, currently in office.
 */
export async function requireCopasManager(req: Request, res: Response, next: NextFunction) {
    const email = req.user?.email;
    if (!email)
        return res.status(401).json({ message: "Unauthorized" });

    if (!(await canManageCopas(email)))
        return res.status(403).json({ message: "Only presidents and sports directors of the LEU can manage the Copas" });

    next();
}

/** Requires `authMiddleware` first. Responds 403 unless the logged-in user is in the LEU's board now (president, vice or director). */
export async function requireLeuBoard(req: Request, res: Response, next: NextFunction) {
    const email = req.user?.email;
    if (!email)
        return res.status(401).json({ message: "Unauthorized" });

    if (!(await isLeuBoardMember(email)))
        return res.status(403).json({ message: "Only the LEU board can see the contact messages" });

    next();
}
