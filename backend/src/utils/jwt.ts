import jwt, { JwtPayload } from "jsonwebtoken";
import { UserPayload } from "../types/users";
import { JWT_SECRET } from "./secrets";

const ALGORITHM = "HS256";
const JWT_EXPIRES_IN = (process.env.JWT_EXPIRES_IN || "1h") as jwt.SignOptions["expiresIn"];

export function signToken(payload: UserPayload): string {
    return jwt.sign(payload, JWT_SECRET, {
        algorithm: ALGORITHM,
        expiresIn: JWT_EXPIRES_IN,
    });
}

export function verifyToken(token: string): UserPayload {
    const decoded = jwt.verify(token, JWT_SECRET, { algorithms: [ALGORITHM] }) as JwtPayload;

    return decoded as UserPayload;
}
